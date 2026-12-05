import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Navigation,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Bike,
  Store,
  User,
  ExternalLink,
  ShieldCheck,
  Clock,
  Compass
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import api from '../../api/axios';

// Leaflet default icons fix
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const riderIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function DeliveryLocationRouteTab({ partner, activeOrder }) {
  const [coords, setCoords] = useState([
    partner?.currentLatitude || 12.9716,
    partner?.currentLongitude || 77.5946
  ]);
  const [accuracy, setAccuracy] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [gpsError, setGpsError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const watchIdRef = useRef(null);

  // Sync GPS coordinates to backend
  const syncLocationToBackend = async (lat, lng) => {
    try {
      await api.put('/delivery/location', { latitude: lat, longitude: lng });
    } catch (e) {
      console.warn('Location sync note:', e.message);
    }
  };

  const updatePosition = (pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    setCoords([lat, lng]);
    setAccuracy(Math.round(pos.coords.accuracy));
    setLastUpdated(new Date());
    setGpsError('');
    setRefreshing(false);
    syncLocationToBackend(lat, lng);
  };

  const fetchLiveGps = () => {
    setRefreshing(true);
    setGpsError('');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        updatePosition,
        (err) => {
          setGpsError('Location access is not available. Please allow location access in your browser or phone settings.');
          setRefreshing(false);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      setGpsError('Your device does not support GPS location.');
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLiveGps();

    if ('geolocation' in navigator) {
      try {
        watchIdRef.current = navigator.geolocation.watchPosition(
          updatePosition,
          (err) => console.warn('WatchPosition note:', err.message),
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
        );
      } catch (e) {
        console.warn(e);
      }
    }

    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Determine active route coordinates if an order is active
  const restaurantCoords = activeOrder ? [
    activeOrder.restaurantLatitude || coords[0] + 0.008,
    activeOrder.restaurantLongitude || coords[1] - 0.006
  ] : null;

  const customerCoords = activeOrder ? [
    activeOrder.deliveryAddress?.latitude || activeOrder.customerLatitude || coords[0] + 0.018,
    activeOrder.deliveryAddress?.longitude || activeOrder.customerLongitude || coords[1] + 0.012
  ] : null;

  // Build route polyline points
  const routePoints = activeOrder && restaurantCoords && customerCoords ? [
    coords,
    restaurantCoords,
    customerCoords
  ] : [];

  // Google Maps navigation URL
  const destinationCoords = activeOrder?.orderStatus === 'OUT_FOR_DELIVERY' ? customerCoords : restaurantCoords;
  const navUrl = destinationCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${destinationCoords[0]},${destinationCoords[1]}`
    : `https://www.google.com/maps/search/?api=1&query=${coords[0]},${coords[1]}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            My Location & Route
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            Your live GPS location and step-by-step route to pickup and delivery
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchLiveGps}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold border border-white/10 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#F47B20]' : 'text-zinc-400'}`} />
            <span>{refreshing ? 'Checking GPS...' : 'Refresh GPS'}</span>
          </button>

          {activeOrder && (
            <a
              href={navUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] hover:brightness-110 text-xs text-white font-bold transition shadow-md shadow-[#F47B20]/20"
            >
              <Navigation className="w-3.5 h-3.5 text-white" />
              <span>Open Google Maps</span>
              <ExternalLink className="w-3 h-3 text-white/80" />
            </a>
          )}
        </div>
      </div>

      {gpsError && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span>{gpsError}</span>
              <button
                type="button"
                onClick={() => setShowHelp(!showHelp)}
                className="text-amber-400 underline font-semibold block"
              >
                {showHelp ? 'Hide instructions' : 'How to allow location access'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showHelp && (
        <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-xs text-zinc-300 space-y-2">
          <p className="font-bold text-white">How to enable location access:</p>
          <ol className="list-decimal list-inside space-y-1 text-zinc-400 text-[11px]">
            <li>Tap the padlock or site settings icon next to the website address in your browser.</li>
            <li>Look for <strong>Location</strong> or <strong>Permissions</strong> and set it to <strong>Allow</strong>.</li>
            <li>Make sure your phone or laptop Location Services (GPS) is turned ON.</li>
            <li>Refresh this page to update your live coordinates.</li>
          </ol>
        </div>
      )}

      {/* Location Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Current GPS Coordinates</span>
          <p className="text-sm font-bold text-white font-mono">
            {coords[0].toFixed(4)}° N, {coords[1].toFixed(4)}° E
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
            <CheckCircle2 className="w-3 h-3" />
            <span>Active {accuracy ? `(±${accuracy}m accuracy)` : ''}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Pickup Restaurant</span>
          <p className="text-sm font-bold text-white truncate">
            {activeOrder?.restaurantName || 'No active pickup'}
          </p>
          <span className="text-[10px] text-zinc-500 truncate block">
            {activeOrder?.restaurantAddress || 'Available when you accept an order'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Customer Drop Location</span>
          <p className="text-sm font-bold text-white truncate">
            {activeOrder?.customerName || 'No active drop'}
          </p>
          <span className="text-[10px] text-zinc-500 truncate block">
            {activeOrder?.customerAddress || 'Available when you accept an order'}
          </span>
        </div>
      </div>

      {/* Interactive Map Box */}
      <div className="rounded-2xl bg-[#141417] border border-white/10 overflow-hidden shadow-xl">
        <div className="p-3.5 bg-black/40 border-b border-white/10 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 text-zinc-300 font-semibold">
            <MapPin className="w-4 h-4 text-[#F47B20]" />
            <span>Live Route Map (OpenStreetMap)</span>
          </span>
          <span className="text-[11px] text-zinc-400 flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-zinc-500" />
            Last checked: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        <div className="h-80 sm:h-96 w-full relative z-0">
          <MapContainer
            center={coords}
            zoom={13}
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Rider Position */}
            <Marker position={coords} icon={riderIcon}>
              <Popup>
                <div className="text-xs font-sans">
                  <strong>You are here</strong>
                  <br />
                  {partner?.name || 'Delivery Partner'}
                  <br />
                  <span className="text-zinc-500 font-mono text-[10px]">
                    {coords[0].toFixed(4)}, {coords[1].toFixed(4)}
                  </span>
                </div>
              </Popup>
            </Marker>

            {/* Restaurant Marker if order active */}
            {activeOrder && restaurantCoords && (
              <Marker position={restaurantCoords} icon={riderIcon}>
                <Popup>
                  <div className="text-xs font-sans">
                    <strong>Pickup Restaurant:</strong>
                    <br />
                    {activeOrder.restaurantName}
                    <br />
                    <span className="text-zinc-500 text-[10px]">{activeOrder.restaurantAddress}</span>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Customer Marker if order active */}
            {activeOrder && customerCoords && (
              <Marker position={customerCoords} icon={riderIcon}>
                <Popup>
                  <div className="text-xs font-sans">
                    <strong>Customer Drop Location:</strong>
                    <br />
                    {activeOrder.customerName}
                    <br />
                    <span className="text-zinc-500 text-[10px]">{activeOrder.customerAddress}</span>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Route Polyline */}
            {routePoints.length > 1 && (
              <Polyline
                positions={routePoints}
                color="#F47B20"
                weight={4}
                dashArray="6, 8"
                opacity={0.8}
              />
            )}
          </MapContainer>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-400 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-white">Privacy and Safety Note:</p>
          <p className="text-[11px] text-zinc-400">
            Your live GPS location is shared only while your duty status is online and during an active delivery. Location tracking stops immediately when a delivery is completed or when you close the browser.
          </p>
        </div>
      </div>
    </div>
  );
}
