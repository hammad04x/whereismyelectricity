'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Map,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Zap,
  ArrowRight,
  ExternalLink,
  Search,
  Filter,
  Navigation,
  MapPin,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import InteractiveMap from '../maps/InteractiveMap';

const TALUKA_CENTERS = {
  Palanpur: { center: [24.1628, 72.4273], zoom: 12 },
  Deesa: { center: [24.2527, 72.1423], zoom: 12 },
  Vadgam: { center: [24.0464, 72.4865], zoom: 12 },
  Danta: { center: [24.2743, 72.8396], zoom: 12 },
  Amirgadh: { center: [24.4207, 72.6224], zoom: 12 },
  Dantiwada: { center: [24.3702, 72.3067], zoom: 12 },
  Dhanera: { center: [24.5201, 72.0215], zoom: 12 },
  Hadad: { center: [24.3173, 72.9337], zoom: 12 },
  Kankrej: { center: [23.9214, 71.8074], zoom: 12 },
  Ogad: { center: [24.0530, 72.1125], zoom: 12 },
};

const ALL_TALUKAS = [
  'Palanpur',
  'Deesa',
  'Vadgam',
  'Danta',
  'Amirgadh',
  'Dantiwada',
  'Dhanera',
  'Hadad',
  'Kankrej',
  'Ogad',
];

export default function HomeMapSection({ initialLocations = [] }) {
  const [locations] = useState(initialLocations);
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'PLANNED' | 'NORMAL'
  const [selectedTaluka, setSelectedTaluka] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState([24.1722, 72.4346]);
  const [mapZoom, setMapZoom] = useState(10);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Compute stats across all locations
  const stats = useMemo(() => {
    let active = 0;
    let planned = 0;
    let normal = 0;
    locations.forEach((loc) => {
      if (loc.status === 'ACTIVE_OUTAGE') active++;
      else if (loc.status === 'PLANNED_MAINTENANCE') planned++;
      else normal++;
    });
    return { total: locations.length, active, planned, normal };
  }, [locations]);

  // Filtered locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      // Status filter
      if (statusFilter === 'ACTIVE' && loc.status !== 'ACTIVE_OUTAGE') return false;
      if (statusFilter === 'PLANNED' && loc.status !== 'PLANNED_MAINTENANCE') return false;
      if (statusFilter === 'NORMAL' && loc.status !== 'NORMAL' && loc.status !== 'RESTORED') return false;

      // Taluka filter
      if (selectedTaluka !== 'ALL' && loc.taluka !== selectedTaluka) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = loc.name?.toLowerCase().includes(q);
        const matchTaluka = loc.taluka?.toLowerCase().includes(q);
        const matchCode = loc.postalCode?.includes(q);
        if (!matchName && !matchTaluka && !matchCode) return false;
      }

      return true;
    });
  }, [locations, statusFilter, selectedTaluka, searchQuery]);

  // Default selected location to the first active outage if none selected
  const activeSelected = selectedLocation || filteredLocations.find((l) => l.status === 'ACTIVE_OUTAGE') || filteredLocations[0];

  const handleSelectTaluka = (talukaName) => {
    setSelectedTaluka(talukaName);
    if (talukaName === 'ALL') {
      setMapCenter([24.1722, 72.4346]);
      setMapZoom(10);
    } else if (TALUKA_CENTERS[talukaName]) {
      setMapCenter(TALUKA_CENTERS[talukaName].center);
      setMapZoom(TALUKA_CENTERS[talukaName].zoom);
    }
  };

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden p-6 sm:p-8">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 mb-2.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            LIVE GEOGRAPHICAL GRID • BANASKANTHA DISTRICT
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            District Electricity Outage & Feeder Map
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Live interactive satellite & GIS mapping of active feeder line disruptions, scheduled transformer maintenance, and restored rural and urban supply.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/map"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-900 hover:bg-blue-600 text-white shadow-sm transition-all shrink-0"
          >
            <Map className="w-4 h-4 text-amber-400" />
            Open Dedicated Map View
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6 items-center">
        {/* Status Pill Filters */}
        <div className="md:col-span-6 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'ALL'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            All Locations ({stats.total})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('ACTIVE')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'ACTIVE'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            Active ({stats.active})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('PLANNED')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'PLANNED'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
            }`}
          >
            <Clock className="w-3 h-3 text-amber-600" />
            Planned ({stats.planned})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('NORMAL')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'NORMAL'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Normal ({stats.normal})
          </button>
        </div>

        {/* Search within Map */}
        <div className="md:col-span-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area or PIN code..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50"
            />
          </div>
        </div>

        {/* Taluka Selector */}
        <div className="md:col-span-3 flex justify-end">
          <select
            value={selectedTaluka}
            onChange={(e) => handleSelectTaluka(e.target.value)}
            className="w-full text-xs font-bold px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">All 10 Talukas (District Overview)</option>
            {ALL_TALUKAS.map((t) => (
              <option key={t} value={t}>
                {t} Taluka
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Map + Selected Location Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Map Canvas (8 cols) */}
        <div className="lg:col-span-8 min-h-[480px] h-[520px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative">
          <InteractiveMap
            locations={filteredLocations}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            center={mapCenter}
            zoom={mapZoom}
            className="h-full"
          />
        </div>

        {/* Selected Location Card & Real-time Feeder Status (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between bg-slate-50 border border-slate-200 rounded-2xl p-5">
          {activeSelected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  {activeSelected.taluka} Taluka • {activeSelected.type}
                </span>

                {activeSelected.status === 'ACTIVE_OUTAGE' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-100 text-red-700 border border-red-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    Active Outage
                  </span>
                )}
                {activeSelected.status === 'PLANNED_MAINTENANCE' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                    <Clock className="w-3 h-3 text-amber-600" />
                    Maintenance
                  </span>
                )}
                {activeSelected.status === 'RESTORED' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Restored
                  </span>
                )}
                {activeSelected.status === 'NORMAL' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                    <Zap className="w-3 h-3 text-blue-600" />
                    Grid Normal
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  {activeSelected.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  Banaskantha District {activeSelected.postalCode ? `• PIN: ${activeSelected.postalCode}` : ''}
                </p>
              </div>

              {/* Specific Outage Detail Box */}
              {activeSelected.status === 'ACTIVE_OUTAGE' && activeSelected.activeOutages?.length > 0 && (
                <div className="bg-red-50/80 border border-red-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-red-800">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>{activeSelected.activeOutages[0].title}</span>
                  </div>
                  {activeSelected.activeOutages[0].estimatedRestorationAt && (
                    <div className="text-[11px] text-red-700 bg-red-100/60 px-2.5 py-1 rounded">
                      Est. Restoration:{' '}
                      <strong className="font-bold">
                        {new Date(activeSelected.activeOutages[0].estimatedRestorationAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </strong>
                    </div>
                  )}
                  {activeSelected.activeOutages[0].reason && (
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Cause: {activeSelected.activeOutages[0].reason}
                    </p>
                  )}
                  <Link
                    href={`/outages/${activeSelected.activeOutages[0].id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-900 underline mt-1"
                  >
                    View Incident Timeline &rarr;
                  </Link>
                </div>
              )}

              {activeSelected.status === 'PLANNED_MAINTENANCE' && activeSelected.plannedOutages?.length > 0 && (
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{activeSelected.plannedOutages[0].title}</span>
                  </div>
                  {activeSelected.plannedOutages[0].scheduledStartAt && (
                    <div className="text-[11px] text-amber-800 bg-amber-100/60 px-2.5 py-1 rounded">
                      Scheduled Window:{' '}
                      <strong className="font-bold">
                        {new Date(activeSelected.plannedOutages[0].scheduledStartAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </strong>
                    </div>
                  )}
                  <Link
                    href={`/outages/${activeSelected.plannedOutages[0].id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-900 underline mt-1"
                  >
                    View Maintenance Details &rarr;
                  </Link>
                </div>
              )}

              {activeSelected.status === 'NORMAL' && (
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Feeder Supply Stable</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    All connected distribution transformers and feeder lines are currently energized with normal voltage.
                  </p>
                </div>
              )}

              {/* Navigation button */}
              <div className="pt-2">
                <Link
                  href={`/areas/${activeSelected.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-xs transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  View Locality Details & Past History
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <MapPin className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs">Click any pin on the map to inspect locality feeder status.</p>
            </div>
          )}

          {/* Quick Taluka Jump Chips */}
          <div className="border-t border-slate-200 pt-4 mt-4">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
              Quick Taluka Map Navigation
            </span>
            <div className="flex flex-wrap gap-1">
              {ALL_TALUKAS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectTaluka(t)}
                  className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${
                    selectedTaluka === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

