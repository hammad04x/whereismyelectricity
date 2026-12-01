'use client';

import React, { useState, useEffect } from 'react';
import { useLocation } from './LocationContext';
import { MapPin, Search, X, Check, Bookmark, RefreshCw, ChevronRight } from 'lucide-react';

export default function ManualLocationModal() {
  const {
    selectorOpen,
    closeSelector,
    selectLocationManual,
    manualRememberIntent,
    gpsError,
  } = useLocation();

  const [taluka, setTaluka] = useState('Palanpur');
  const [searchTerm, setSearchTerm] = useState('');
  const [locations, setLocations] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [rememberDevice, setRememberDevice] = useState(manualRememberIntent);
  const [loadingLocations, setLoadingLocations] = useState(false);

  const talukas = [
    'Palanpur',
    'Deesa',
    'Vadgam',
    'Danta',
    'Amirgadh',
    'Dantiwada',
    'Dhanera',
    'Tharad',
    'Vav',
    'Suigam',
    'Bhabhar',
    'Diyodar',
    'Kankrej',
    'Lakhani',
  ];

  // Sync remember intent when opening
  useEffect(() => {
    setRememberDevice(manualRememberIntent);
  }, [manualRememberIntent]);

  // Load locations when taluka or search changes
  useEffect(() => {
    if (!selectorOpen) return;

    let cancelled = false;
    setLoadingLocations(true);

    const query = new URLSearchParams({
      taluka,
      limit: '50',
    });
    if (searchTerm) query.set('search', searchTerm);

    fetch(`/api/public/locations?${query.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json.success) {
          setLocations(json.data || []);
          if (json.data?.length > 0 && !selectedLoc) {
            setSelectedLoc(json.data[0]);
          }
        }
      })
      .catch((e) => console.error(e))
      .finally(() => {
        if (!cancelled) setLoadingLocations(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectorOpen, taluka, searchTerm]);

  if (!selectorOpen) return null;

  const handleApply = () => {
    if (selectedLoc) {
      selectLocationManual(selectedLoc, rememberDevice);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              Select Your Locality
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose your taluka, village, or town in Banaskantha District
            </p>
          </div>

          <button
            onClick={closeSelector}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Error notice if forwarded here from GPS failure */}
        {gpsError && (
          <div className="mx-5 mt-4 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
            {gpsError}
          </div>
        )}

        {/* Filters */}
        <div className="p-5 border-b border-slate-100 space-y-3">
          {/* Taluka Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Select Taluka (14 Official Talukas)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {talukas.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTaluka(t);
                    setSelectedLoc(null);
                  }}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center truncate ${
                    taluka === t
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search villages or areas in ${taluka}...`}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50"
            />
          </div>
        </div>

        {/* Locations List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2 min-h-[180px]">
          {loadingLocations ? (
            <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
              <span>Loading areas in {taluka}...</span>
            </div>
          ) : locations.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No matching locations found in {taluka}.
            </div>
          ) : (
            locations.map((loc) => {
              const isSelected = selectedLoc?.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLoc(loc)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/60 shadow-sm ring-1 ring-blue-500'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                      {loc.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {loc.type} • {loc.taluka} Taluka • Banaskantha {loc.postalCode ? `• PIN ${loc.postalCode}` : ''}
                    </p>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Remember Checkbox */}
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 select-none">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
            />
            <span className="font-medium">Remember my location on this site</span>
          </label>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={closeSelector}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedLoc}
              onClick={handleApply}
              className="flex-1 sm:flex-none px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Confirm Location</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

