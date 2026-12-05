import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { X, MapPin, Navigation, Home, Briefcase, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

// Fix Leaflet's default marker icon issue with bundlers
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const customIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Map event component to handle clicks and pin movements
const LocationMarker = ({ position, setPosition, onReverseGeocode }) => {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
      onReverseGeocode(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? (
    <Marker
      position={position}
      icon={customIcon}
      draggable={true}
      eventHandlers={{
        dragend(e) {
          const marker = e.target;
          const pos = marker.getLatLng();
          setPosition([pos.lat, pos.lng]);
          onReverseGeocode(pos.lat, pos.lng);
        },
      }}
    />
  ) : null;
};

const AddressMapModal = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  onAddressSaved: propOnAddressSaved,
}) => {
  const {
    currentLocation,
    selectLocation,
    isMapModalOpen,
    setIsMapModalOpen,
    fetchSavedAddresses,
    detectGPSLocation,
    gpsLoading,
  } = useLocationContext();

  const { user } = useAuth();

  // Support both context-controlled and prop-controlled visibility
  const isModalVisible = propIsOpen !== undefined ? propIsOpen : isMapModalOpen;

  const handleClose = () => {
    if (propOnClose) {
      propOnClose();
    } else {
      setIsMapModalOpen(false);
    }
  };

  // Default to Bengaluru coordinates (12.9716, 77.5946)
  const [position, setPosition] = useState([
    currentLocation.latitude && currentLocation.city !== 'Metropolis' ? currentLocation.latitude : 12.9716,
    currentLocation.longitude && currentLocation.city !== 'Metropolis' ? currentLocation.longitude : 77.5946,
  ]);

  const [addressDetails, setAddressDetails] = useState({
    label: 'HOME',
    houseNo: '',
    street: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    zipCode: '',
    isDefault: false,
    saveToProfile: !!user,
  });

  const [loadingGeocode, setLoadingGeocode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isModalVisible) {
      const initLat = currentLocation.latitude && currentLocation.city !== 'Metropolis' ? currentLocation.latitude : 12.9716;
      const initLng = currentLocation.longitude && currentLocation.city !== 'Metropolis' ? currentLocation.longitude : 77.5946;
      setPosition([initLat, initLng]);

      setAddressDetails({
        label: currentLocation.label === 'Current Location' || !currentLocation.label ? 'HOME' : currentLocation.label,
        houseNo: '',
        street: currentLocation.street && currentLocation.street !== 'MG Road, Central Market' ? currentLocation.street : '',
        city: currentLocation.city && currentLocation.city !== 'Metropolis' ? currentLocation.city : 'Bengaluru',
        state: currentLocation.state || 'Karnataka',
        zipCode: currentLocation.zipCode && currentLocation.zipCode !== '500001' ? currentLocation.zipCode : '560001',
        isDefault: false,
        saveToProfile: !!user,
      });
      setErrorMsg('');
    }
  }, [isModalVisible, currentLocation, user]);

  if (!isModalVisible) return null;

  const handleReverseGeocode = async (lat, lng) => {
    setLoadingGeocode(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      if (data && data.address) {
        const road = data.address.road || data.address.neighbourhood || data.address.suburb || '';
        const city = data.address.city || data.address.town || data.address.state_district || 'Bengaluru';
        const state = data.address.state || 'Karnataka';
        const zip = data.address.postcode || '';

        setAddressDetails((prev) => ({
          ...prev,
          street: road ? `${road}` : prev.street,
          city: city,
          state: state,
          zipCode: zip || prev.zipCode,
        }));
      }
    } catch (e) {
      console.warn('Reverse geocode notice:', e);
    } finally {
      setLoadingGeocode(false);
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const fullStreet = addressDetails.houseNo
      ? `${addressDetails.houseNo.trim()}, ${addressDetails.street.trim()}`
      : addressDetails.street.trim();

    if (!fullStreet) {
      setErrorMsg('Please enter a street address or building name.');
      return;
    }

    setSaving(true);

    const payload = {
      label: addressDetails.label,
      street: fullStreet,
      city: addressDetails.city || 'Bengaluru',
      state: addressDetails.state || 'Karnataka',
      zipCode: addressDetails.zipCode || '560001',
      latitude: position[0],
      longitude: position[1],
      isDefault: addressDetails.isDefault,
    };

    try {
      let savedAddress = { ...payload };

      // If user is logged in and chose to save address to their profile
      if (user && addressDetails.saveToProfile) {
        const res = await api.post('/addresses', payload);
        savedAddress = res.data;
        await fetchSavedAddresses();
      }

      // Update active location
      selectLocation(savedAddress);

      // Call callback prop if provided (e.g. from CheckoutPage)
      if (propOnAddressSaved) {
        propOnAddressSaved(savedAddress);
      }

      setSaving(false);
      handleClose();
    } catch (err) {
      console.error('Failed to save address:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to save address. Please check details and try again.';
      setErrorMsg(msg);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50/70 dark:bg-slate-850/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Add Delivery Address</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Pin your location on the map and confirm address details</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Interactive Leaflet Map */}
        <div className="relative h-60 w-full bg-slate-100 dark:bg-slate-800">
          <MapContainer
            center={position}
            zoom={14}
            scrollWheelZoom={true}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationMarker
              position={position}
              setPosition={setPosition}
              onReverseGeocode={handleReverseGeocode}
            />
          </MapContainer>

          {/* Map Overlay Button: Detect GPS */}
          <button
            type="button"
            onClick={detectGPSLocation}
            disabled={gpsLoading}
            className="absolute bottom-3 right-3 z-[1000] flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-200 rounded-xl shadow-md border border-gray-200 dark:border-white/10 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition"
          >
            {gpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-500" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-brand-500" />
            )}
            Use Current GPS
          </button>

          {loadingGeocode && (
            <div className="absolute top-3 left-3 z-[1000] bg-white/90 dark:bg-slate-900/90 backdrop-blur px-2.5 py-1 rounded-md text-[11px] font-medium text-gray-600 dark:text-gray-300 shadow">
              Fetching location details...
            </div>
          )}
        </div>

        {/* Address Form */}
        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          {/* Label selector */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Save As
            </label>
            <div className="flex gap-2">
              {[
                { label: 'HOME', icon: Home },
                { label: 'WORK', icon: Briefcase },
                { label: 'OTHER', icon: MapPin },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setAddressDetails({ ...addressDetails, label })}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    addressDetails.label === label
                      ? 'bg-brand-50 dark:bg-brand-950/60 border-brand-500 text-brand-700 dark:text-brand-400 shadow-xs'
                      : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Flat / House No */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                House / Flat / Floor No.
              </label>
              <input
                type="text"
                value={addressDetails.houseNo}
                onChange={(e) => setAddressDetails({ ...addressDetails, houseNo: e.target.value })}
                placeholder="e.g. Flat 301, 3rd Floor"
                className="w-full px-3.5 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Street / Area / Apartment Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={addressDetails.street}
                onChange={(e) => setAddressDetails({ ...addressDetails, street: e.target.value })}
                placeholder="e.g. 100 Feet Rd, Indiranagar"
                className="w-full px-3.5 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
              <input
                type="text"
                required
                value={addressDetails.city}
                onChange={(e) => setAddressDetails({ ...addressDetails, city: e.target.value })}
                placeholder="Bengaluru"
                className="w-full px-3.5 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
              <input
                type="text"
                required
                value={addressDetails.zipCode}
                onChange={(e) => setAddressDetails({ ...addressDetails, zipCode: e.target.value })}
                placeholder="560038"
                className="w-full px-3.5 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {user && (
            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addressDetails.saveToProfile}
                  onChange={(e) =>
                    setAddressDetails({ ...addressDetails, saveToProfile: e.target.checked })
                  }
                  className="rounded text-brand-500 focus:ring-brand-500"
                />
                <span>Save this address to my profile address book</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addressDetails.isDefault}
                  onChange={(e) =>
                    setAddressDetails({ ...addressDetails, isDefault: e.target.checked })
                  }
                  className="rounded text-brand-500 focus:ring-brand-500"
                />
                <span>Set as default delivery address</span>
              </label>
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md shadow-brand-500/25 transition disabled:opacity-60"
            >
              {saving ? 'Saving Address...' : 'Save & Deliver Here'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddressMapModal;
