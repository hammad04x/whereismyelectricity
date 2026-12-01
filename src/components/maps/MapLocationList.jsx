'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Zap, Clock, CheckCircle2, AlertTriangle, ChevronRight } from 'lucide-react';

export default function MapLocationList({
  locations = [],
  selectedLocation = null,
  onSelectLocation = () => {},
}) {
  if (locations.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
        <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <h4 className="text-sm font-semibold text-slate-700">No locations found</h4>
        <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or search term.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
      {locations.map((loc) => {
        const isSelected = selectedLocation?.id === loc.id;

        return (
          <div
            key={loc.id}
            onClick={() => onSelectLocation(loc)}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
              isSelected
                ? 'border-blue-500 bg-blue-50/70 shadow-sm ring-1 ring-blue-400'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    {loc.taluka}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    {loc.type}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                  <MapPin
                    className={`w-3.5 h-3.5 shrink-0 ${
                      loc.status === 'ACTIVE_OUTAGE'
                        ? 'text-rose-600'
                        : loc.status === 'PLANNED_MAINTENANCE'
                        ? 'text-amber-500'
                        : loc.status === 'RESTORED'
                        ? 'text-emerald-500'
                        : 'text-blue-500'
                    }`}
                  />
                  {loc.name}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Banaskantha • PIN {loc.postalCode || '385001'}
                </p>
              </div>

              {/* Status Indicator Badge */}
              <div className="shrink-0 text-right">
                {loc.status === 'ACTIVE_OUTAGE' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                    <AlertTriangle className="w-3 h-3" />
                    {loc.activeOutagesCount} Outage
                  </span>
                )}
                {loc.status === 'PLANNED_MAINTENANCE' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    <Clock className="w-3 h-3" />
                    {loc.plannedOutagesCount} Planned
                  </span>
                )}
                {loc.status === 'RESTORED' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    Restored
                  </span>
                )}
                {loc.status === 'NORMAL' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                    <Zap className="w-3 h-3 text-slate-400" />
                    Normal
                  </span>
                )}
              </div>
            </div>

            {/* Outage Teaser & Link */}
            {loc.activeOutages && loc.activeOutages.length > 0 && (
              <div className="mt-2.5 pt-2 border-t border-rose-100/80">
                <p className="text-xs text-rose-700 font-medium line-clamp-1">
                  {loc.activeOutages[0].title}
                </p>
                {loc.activeOutages[0].estimatedRestorationAt && (
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Est. Restoration:{' '}
                    <span className="font-semibold text-slate-800">
                      {new Date(loc.activeOutages[0].estimatedRestorationAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </p>
                )}
              </div>
            )}

            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400">Click to locate on map</span>
              <Link
                href={`/areas/${loc.id}`}
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
              >
                Area page <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

