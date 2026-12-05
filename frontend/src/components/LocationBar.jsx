import React, { useState } from 'react';
import { MapPin, ChevronDown, Navigation, Plus, Check } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';

const LocationBar = () => {
  const {
    currentLocation,
    selectLocation,
    savedAddresses,
    setIsMapModalOpen,
    detectGPSLocation,
    gpsLoading,
  } = useLocationContext();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {/* Current Address Button in Navbar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-left bg-gray-50 hover:bg-gray-100 border border-gray-200/80 rounded-xl transition max-w-[200px] sm:max-w-[280px]"
      >
        <MapPin className="w-4 h-4 text-brand-500 flex-shrink-0" />
        <div className="truncate">
          <span className="block font-bold text-gray-800 text-[11px] truncate uppercase">
            {currentLocation.label || 'Deliver to'}
          </span>
          <span className="block text-gray-500 text-[10px] truncate -mt-0.5">
            {currentLocation.street || 'Set your delivery location'}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 ml-auto" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1">
              Select Delivery Address
            </div>

            {/* Quick Actions */}
            <div className="space-y-1 my-2">
              <button
                onClick={() => {
                  detectGPSLocation();
                  setIsOpen(false);
                }}
                disabled={gpsLoading}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-brand-600 bg-brand-50/70 hover:bg-brand-100/70 rounded-xl transition"
              >
                <Navigation className="w-4 h-4 text-brand-500" />
                <span>{gpsLoading ? 'Detecting GPS...' : 'Use Current GPS Location'}</span>
              </button>

              <button
                onClick={() => {
                  setIsMapModalOpen(true);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 border border-dashed border-gray-200 rounded-xl transition"
              >
                <Plus className="w-4 h-4 text-gray-500" />
                <span>Pick on Interactive Map</span>
              </button>
            </div>

            {/* Saved Addresses list */}
            {savedAddresses.length > 0 && (
              <div className="border-t border-gray-100 pt-2 space-y-1 max-h-48 overflow-y-auto">
                <div className="text-[10px] font-bold text-gray-400 uppercase px-2 py-0.5">
                  Saved Locations
                </div>
                {savedAddresses.map((addr) => {
                  const isSelected =
                    currentLocation.latitude === addr.latitude &&
                    currentLocation.longitude === addr.longitude;

                  return (
                    <button
                      key={addr.id}
                      onClick={() => {
                        selectLocation(addr);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left p-2 rounded-xl flex items-start justify-between gap-2 transition ${
                        isSelected ? 'bg-orange-50/80 text-brand-900' : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="truncate text-xs">
                        <span className="font-bold block text-[11px]">{addr.label || addr.type || 'HOME'}</span>
                        <span className="text-gray-500 text-[10px] block truncate">{addr.street}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-500 flex-shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default LocationBar;
