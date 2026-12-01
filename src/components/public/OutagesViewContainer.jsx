'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, Map, AlertTriangle } from 'lucide-react';
import OutageCard from '../ui/OutageCard';
import InteractiveMap from '../maps/InteractiveMap';

export default function OutagesViewContainer({ outages = [], mapLocations = [] }) {
  const [viewMode, setViewMode] = useState('CARDS'); // 'CARDS' | 'MAP'
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Active locations specifically for outages page
  const activeCount = mapLocations.filter((l) => l.status === 'ACTIVE_OUTAGE').length;

  return (
    <div className="space-y-4">
      {/* View Switcher Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">
            {outages.length} Outage Reports Listed
          </span>
          {activeCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              {activeCount} Active on Grid Map
            </span>
          )}
        </div>

        {/* Clean View Mode Toggle */}
        <div className="inline-flex p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('CARDS')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              viewMode === 'CARDS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Cards View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('MAP')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              viewMode === 'MAP'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* View Content: Cards or Interactive Map */}
      {viewMode === 'MAP' ? (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Geographical Outage Map • Banaskantha
              </h3>
              <p className="text-xs text-slate-500">
                Red pins represent active supply disruptions; click any pin for details and restoration time.
              </p>
            </div>
            <Link
              href="/map"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Open Full District Map &rarr;
            </Link>
          </div>

          <div className="h-[520px] rounded-lg overflow-hidden border border-slate-200">
            <InteractiveMap
              locations={mapLocations}
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
            />
          </div>
        </div>
      ) : (
        <>
          {outages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {outages.map((outage) => (
                <OutageCard key={outage.id} outage={outage} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No matching outages found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No active or scheduled disruptions match the selected filter criteria.
              </p>
              <div className="mt-4">
                <Link
                  href="/outages"
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-block"
                >
                  Clear All Filters
                </Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

