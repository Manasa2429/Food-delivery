import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const LocationContext = createContext(null);

const DEFAULT_LOCATION = {
  label: 'HOME',
  street: 'MG Road, Central Bengaluru',
  city: 'Bengaluru',
  state: 'Karnataka',
  zipCode: '560001',
  latitude: 12.9716,
  longitude: 77.5946,
};

export const LocationProvider = ({ children }) => {
  const { user } = useAuth();
  const [currentLocation, setCurrentLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('foodiego_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.city === 'Metropolis' || parsed.latitude > 15 || !parsed.city) {
          localStorage.setItem('foodiego_location', JSON.stringify(DEFAULT_LOCATION));
          return DEFAULT_LOCATION;
        }
        return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_LOCATION;
  });
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Fetch user addresses from backend if logged in
  useEffect(() => {
    if (user) {
      fetchSavedAddresses();
    } else {
      setSavedAddresses([]);
    }
  }, [user]);

  const fetchSavedAddresses = async () => {
    try {
      const res = await api.get('/addresses');
      setSavedAddresses(res.data);

      // If user has a default address, apply it if no location selected or default location is active
      const defaultAddr = res.data.find((a) => a.default || a.isDefault);
      if (defaultAddr && (!localStorage.getItem('foodiego_location') || currentLocation.city === 'Metropolis')) {
        selectLocation(defaultAddr);
      }
      return res.data;
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
      return [];
    }
  };

  const selectLocation = (location) => {
    setCurrentLocation(location);
    localStorage.setItem('foodiego_location', JSON.stringify(location));
  };

  const detectGPSLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // Free OpenStreetMap Nominatim reverse geocode (client side)
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const road = data.address?.road || data.address?.suburb || 'Current Location';
          const city = data.address?.city || data.address?.town || data.address?.state_district || 'Bengaluru';

          const detected = {
            label: 'Current Location',
            street: `${road}, ${city}`,
            city: city,
            state: data.address?.state || 'Karnataka',
            zipCode: data.address?.postcode || '',
            latitude,
            longitude,
          };

          selectLocation(detected);
        } catch (err) {
          // Fallback if reverse geocode is slow or offline
          const fallback = {
            label: 'GPS Location',
            street: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
            city: 'Bengaluru',
            latitude,
            longitude,
          };
          selectLocation(fallback);
        } finally {
          setGpsLoading(false);
        }
      },
      (error) => {
        console.warn('GPS location error:', error.message);
        setGpsLoading(false);
        alert('Could not detect location. Please select an address on the map.');
      },
      { timeout: 10000 }
    );
  };

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        selectLocation,
        savedAddresses,
        fetchSavedAddresses,
        isMapModalOpen,
        setIsMapModalOpen,
        detectGPSLocation,
        gpsLoading,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};
