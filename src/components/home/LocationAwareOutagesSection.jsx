'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLocation } from '../location/LocationContext';
import {
  MapPin,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Zap,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
  Compass,
} from 'lucide-react';
import OutageCard from '../ui/OutageCard';

export default function LocationAwareOutagesSection() {
  const { currentLocation, openSelector, openOnboarding, isSaved } = useLocation();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedRadius, setSelectedRadius] = useState(10);
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'PLANNED'

  useEffect(() => {
    if (!currentLocation?.id) return;

    let cancelled = false;
    setLoading(true);

    fetch(`/api/public/outages/nearby?locationId=${currentLocation.id}&radiusKm=${selectedRadius}`)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json.success) {
          setData(json.data);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentLocation, selectedRadius]);

  if (!currentLocation) {
    return (
      <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="max-w-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
            Personalized Outage Updates
          </span>
          <h2 className="text-2xl font-black tracking-tight mt-1">
            See electricity disruptions in your area
          </h2>
          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
            PowerGrid filters electricity updates specifically for your village, town, and feeder lines.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              onClick={openOnboarding}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 font-bold text-xs text-white shadow-sm transition-colors flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              Find My Locality
            </button>
          </div>
        </div>
      </div>
    );
  }

  const outages = data?.outages || [];
  const nearby = data?.nearbyLocations || [];

  const filteredOutages = outages.filter((o) => {
    if (activeTab === 'ACTIVE') return ['ACTIVE', 'RESTORATION_ESTIMATED'].includes(o.status);
    if (activeTab === 'PLANNED') return o.status === 'SCHEDULED' || o.outageType === 'PLANNED';
    return true;
  });

  const activeCount = outages.filter((o) =>
    ['ACTIVE', 'RESTORATION_ESTIMATED'].includes(o.status)
  ).length;
  const plannedCount = outages.filter(
    (o) => o.status === 'SCHEDULED' || o.outageType === 'PLANNED'
  ).length;

  return (
    <section className="space-y-6">
      {/* Locality Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                <MapPin className="w-3.5 h-3.5" />
                Your Locality Context
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {currentLocation.taluka} Taluka • Banaskantha
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>{currentLocation.name}</span>
              {currentLocation.type && (
                <span className="text-xs px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-600 uppercase">
                  {currentLocation.type}
                </span>
              )}
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Showing verified disruptions directly affecting this locality and connected substation feeders.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={openSelector}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              Change Locality
            </button>
            <Link
              href="/map"
              className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              <span>Explore Outage Map</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Status Metrics Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Active In Locality
            </span>
            <span
              className={`text-xl font-black ${
                activeCount > 0 ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              {activeCount}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Planned Maintenance
            </span>
            <span className="text-xl font-black text-amber-600">{plannedCount}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Grid Status
            </span>
            <span
              className={`text-xs font-bold flex items-center gap-1 mt-1 ${
                activeCount > 0 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {activeCount > 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" /> Disruption Reported
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Supply Normal
                </>
              )}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Nearby Discovery Radius
            </span>
            <select
              value={selectedRadius}
              onChange={(e) => setSelectedRadius(Number(e.target.value))}
              className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer mt-0.5"
            >
              <option value={10}>10 km Radius</option>
              <option value={25}>25 km Radius</option>
              <option value={50}>50 km Radius</option>
            </select>
          </div>
        </div>
      </div>

      {/* Outages List for Selected Locality */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-extrabold text-slate-900">
              Electricity Disruptions Affecting {currentLocation.name}
            </h3>
            {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                activeTab === 'ALL' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              All ({outages.length})
            </button>
            <button
              onClick={() => setActiveTab('ACTIVE')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                activeTab === 'ACTIVE' ? 'bg-white text-rose-600 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setActiveTab('PLANNED')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                activeTab === 'PLANNED' ? 'bg-white text-amber-600 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              Planned ({plannedCount})
            </button>
          </div>
        </div>

        {filteredOutages.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">
              No outages currently affecting {currentLocation.name}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Electricity supply is currently normal on local feeders. Check below for updates in nearby villages within {selectedRadius} km.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOutages.map((outage) => (
              <OutageCard key={outage.id} outage={outage} />
            ))}
          </div>
        )}
      </div>

      {/* SEPARATE Nearby Locations Discovery Section (Section 7.3 Rule: Strictly separated from confirmed outages) */}
      {nearby.length > 0 && (
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-blue-600" />
                Nearby Villages & Localities in {currentLocation.taluka} (Within {selectedRadius} km)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Geographically neighboring areas. Note: Electricity status is independent unless sharing the same feeder line.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            {nearby.map((n) => (
              <Link
                key={n.id}
                href={`/areas/${n.id}`}
                className="p-3 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 mb-0.5">
                    <span>{n.taluka}</span>
                    {n.distanceKm !== null && <span>{n.distanceKm} km</span>}
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                    {n.name}
                  </h4>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                  {n.status === 'ACTIVE_OUTAGE' ? (
                    <span className="font-bold text-rose-600 flex items-center gap-1">
                      <AlertTriangle className="w-2.5 h-2.5" />
                      {n.activeOutageCount} Disruption
                    </span>
                  ) : (
                    <span className="font-semibold text-emerald-600 flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5" /> Normal
                    </span>
                  )}
                  <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
