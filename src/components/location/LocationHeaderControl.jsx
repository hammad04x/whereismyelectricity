'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from './LocationContext';
import { MapPin, Navigation, ListFilter, Trash2, ChevronDown, BookmarkCheck } from 'lucide-react';

export default function LocationHeaderControl() {
  const {
    currentLocation,
    isSaved,
    locationSource,
    openSelector,
    handleOption1ThisTime,
    clearSavedPreference,
    openOnboarding,
  } = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentLocation) {
    return (
      <button
        onClick={openOnboarding}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 shadow-xs whitespace-nowrap transition-colors"
      >
        <MapPin className="w-3.5 h-3.5 text-blue-600" />
        <span>Set Your Area</span>
      </button>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-xs whitespace-nowrap transition-colors"
      >
        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span className="max-w-[110px] sm:max-w-[140px] truncate">
          {currentLocation.name}
        </span>
        {isSaved && (
          <span title="Remembered on this device">
            <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" />
          </span>
        )}
        <ChevronDown className="w-3 h-3 text-slate-400" />
      </button>

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 text-xs animate-in fade-in duration-150">
          <div className="p-2 border-b border-slate-100 mb-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Selected Locality
            </span>
            <div className="font-bold text-slate-900 mt-0.5 text-sm flex items-center justify-between">
              <span>{currentLocation.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-blue-50 text-blue-700">
                {currentLocation.taluka}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {isSaved ? 'Saved on this browser' : 'Active for this visit'}
            </span>
          </div>

          <div className="space-y-0.5">
            {/* Use Device GPS */}
            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false);
                handleOption1ThisTime();
              }}
              className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-2 font-medium"
            >
              <Navigation className="w-3.5 h-3.5 text-blue-600" />
              <span>Use current device location</span>
            </button>

            {/* Change manually */}
            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false);
                openSelector();
              }}
              className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-2 font-medium"
            >
              <ListFilter className="w-3.5 h-3.5 text-slate-600" />
              <span>Choose village or town manually</span>
            </button>

            {/* Clear saved location */}
            {isSaved && (
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  clearSavedPreference();
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-medium mt-1 pt-1 border-t border-slate-100"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Stop remembering my location</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

