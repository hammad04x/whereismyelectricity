'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, AlertTriangle, Clock, CheckCircle2, Zap, Layers, RefreshCw, MapPin } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import MapLocationList from './MapLocationList';
import { useLocation } from '../location/LocationContext';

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

export default function OutageMapContainer({ initialLocations = [] }) {
  const { currentLocation } = useLocation();
  const [locations] = useState(initialLocations);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTaluka, setSelectedTaluka] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [mobileTab, setMobileTab] = useState('MAP'); // 'MAP' | 'LIST'
  const [mapCenter, setMapCenter] = useState([24.1722, 72.4346]);
  const [mapZoom, setMapZoom] = useState(10);

  const handleTalukaChange = (newTaluka) => {
    setSelectedTaluka(newTaluka);
    if (newTaluka === 'ALL') {
      setMapCenter([24.1722, 72.4346]);
      setMapZoom(10);
    } else if (TALUKA_CENTERS[newTaluka]) {
      setMapCenter(TALUKA_CENTERS[newTaluka].center);
      setMapZoom(TALUKA_CENTERS[newTaluka].zoom);
    }
  };

  // When user has a selected location preference, default to it
  useEffect(() => {
    if (currentLocation && !selectedLocation) {
      const match = locations.find((l) => l.id === currentLocation.id);
      if (match) {
        setSelectedLocation(match);
      }
    }
  }, [currentLocation, locations, selectedLocation]);

  const talukas = [
    'Palanpur',
    'Vadgam',
    'Danta',
    'Hadad',
    'Amirgadh',
    'Deesa',
    'Kankrej',
    'Ogad',
    'Dhanera',
    'Dantiwada',
  ];

  // Filtered locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      // Search filter
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const matchName = loc.name?.toLowerCase().includes(query);
        const matchTaluka = loc.taluka?.toLowerCase().includes(query);
        const matchPostal = loc.postalCode?.includes(query);
        if (!matchName && !matchTaluka && !matchPostal) return false;
      }

      // Taluka filter
      if (selectedTaluka !== 'ALL' && loc.taluka !== selectedTaluka) {
        return false;
      }

      // Status filter
      if (selectedStatus === 'ACTIVE' && loc.status !== 'ACTIVE_OUTAGE') {
        return false;
      }
      if (selectedStatus === 'PLANNED' && loc.status !== 'PLANNED_MAINTENANCE') {
        return false;
      }
      if (selectedStatus === 'RESTORED' && loc.status !== 'RESTORED') {
        return false;
      }
      if (selectedStatus === 'NORMAL' && loc.status !== 'NORMAL') {
        return false;
      }

      // Type filter
      if (selectedType === 'CITY' && loc.type !== 'TOWN/CITY') {
        return false;
      }
      if (selectedType === 'VILLAGE' && loc.type !== 'VILLAGE') {
        return false;
      }

      return true;
    });
  }, [locations, searchTerm, selectedTaluka, selectedStatus, selectedType]);

  // Overall counts
  const stats = useMemo(() => {
    let active = 0;
    let planned = 0;
    let restored = 0;
    let normal = 0;

    locations.forEach((loc) => {
      if (loc.status === 'ACTIVE_OUTAGE') active++;
      else if (loc.status === 'PLANNED_MAINTENANCE') planned++;
      else if (loc.status === 'RESTORED') restored++;
      else normal++;
    });

    return { total: locations.length, active, planned, restored, normal };
  }, [locations]);

  return (
    <div className="space-y-6">
      {/* Top Overview Metric Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setSelectedStatus('ALL')}
          className={`p-3 rounded-xl border text-left transition-all ${
            selectedStatus === 'ALL'
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] uppercase font-bold tracking-wider opacity-80 block">
            Monitored Areas
          </span>
          <span className="text-2xl font-black">{stats.total}</span>
          <span className="text-[10px] block opacity-75 mt-0.5">10 Talukas</span>
        </button>

        <button
          onClick={() => setSelectedStatus('ACTIVE')}
          className={`p-3 rounded-xl border text-left transition-all ${
            selectedStatus === 'ACTIVE'
              ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] uppercase font-bold tracking-wider opacity-80 block flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Active Disruptions
          </span>
          <span className="text-2xl font-black">{stats.active}</span>
          <span className="text-[10px] block opacity-75 mt-0.5">Under Field Repair</span>
        </button>

        <button
          onClick={() => setSelectedStatus('PLANNED')}
          className={`p-3 rounded-xl border text-left transition-all ${
            selectedStatus === 'PLANNED'
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] uppercase font-bold tracking-wider opacity-80 block flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Planned Shutdowns
          </span>
          <span className="text-2xl font-black">{stats.planned}</span>
          <span className="text-[10px] block opacity-75 mt-0.5">Scheduled Maintenance</span>
        </button>

        <button
          onClick={() => setSelectedStatus('NORMAL')}
          className={`p-3 rounded-xl border text-left transition-all ${
            selectedStatus === 'NORMAL'
              ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] uppercase font-bold tracking-wider opacity-80 block flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" />
            Normal Supply
          </span>
          <span className="text-2xl font-black">{stats.normal}</span>
          <span className="text-[10px] block opacity-75 mt-0.5">Healthy Feeder Status</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search village, town, area, or PIN code..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Taluka */}
          <select
            value={selectedTaluka}
            onChange={(e) => handleTalukaChange(e.target.value)}
            className="text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">All 10 Talukas</option>
            {talukas.map((t) => (
              <option key={t} value={t}>
                {t} Taluka
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">All Location Types</option>
            <option value="CITY">Towns & Cities</option>
            <option value="VILLAGE">Villages</option>
          </select>

          {/* Reset Filters */}
          {(searchTerm || selectedTaluka !== 'ALL' || selectedStatus !== 'ALL' || selectedType !== 'ALL') && (
            <button
              onClick={() => {
                setSearchTerm('');
                handleTalukaChange('ALL');
                setSelectedStatus('ALL');
                setSelectedType('ALL');
              }}
              className="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tab Toggle */}
      <div className="flex sm:hidden p-1 bg-slate-200 rounded-lg">
        <button
          onClick={() => setMobileTab('MAP')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
            mobileTab === 'MAP' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          Interactive Map ({filteredLocations.length})
        </button>
        <button
          onClick={() => setMobileTab('LIST')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
            mobileTab === 'LIST' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          Locations List ({filteredLocations.length})
        </button>
      </div>

      {/* Main Grid: Interactive Map + Connected Location List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map Column (7 cols on lg) */}
        <div className={`lg:col-span-7 h-[580px] lg:h-[620px] sticky top-20 ${mobileTab === 'LIST' ? 'hidden sm:block' : 'block'}`}>
          <InteractiveMap
            locations={filteredLocations}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            center={mapCenter}
            zoom={mapZoom}
          />
        </div>

        {/* Location List Column (5 cols on lg) */}
        <div className={`lg:col-span-5 ${mobileTab === 'MAP' ? 'hidden sm:block' : 'block'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Matching Locations ({filteredLocations.length})
            </span>
            <span className="text-[11px] text-slate-400">
              Banaskantha District, GJ
            </span>
          </div>

          <MapLocationList
            locations={filteredLocations}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
          />
        </div>
      </div>
    </div>
  );
}

