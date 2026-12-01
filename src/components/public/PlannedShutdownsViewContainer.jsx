'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, Map, Calendar } from 'lucide-react';
import OutageCard from '../ui/OutageCard';
import InteractiveMap from '../maps/InteractiveMap';

export default function PlannedShutdownsViewContainer({ outages = [], mapLocations = [] }) {
  const [viewMode, setViewMode] = useState('CARDS'); // 'CARDS' | 'MAP'
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Filter map locations that have planned maintenance
  const plannedLocations = mapLocations.filter(
    (l) => l.status === 'PLANNED_MAINTENANCE' || (l.plannedOutages && l.plannedOutages.length > 0)
  );

  return (
    <div className="space-y-4">
      {/* View Switcher Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">
            {outages.length} Maintenance Windows Scheduled
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            {plannedLocations.length} Localities on Map
          </span>
        </div>

        {/* View Mode Toggle */}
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

      {/* View Content */}
      {viewMode === 'MAP' ? (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Scheduled Maintenance Geographical Map
              </h3>
              <p className="text-xs text-slate-500">
                Amber pins show areas with advance scheduled shutdowns for grid overhaul.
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
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">
                No Planned Shutdowns Scheduled
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                All regional distribution lines are currently operating under normal schedules.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

