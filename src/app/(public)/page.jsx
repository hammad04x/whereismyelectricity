import React from 'react';
import Link from 'next/link';
import {
  Zap,
  Clock,
  MapPin,
  Calendar,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Search,
  Radio,
  CheckCircle2,
  Map,
} from 'lucide-react';
import { getOutageStatistics, findOutages } from '../../repositories/outage.repository';
import { getMapLocations } from '../../repositories/geography.repository';
import { serializePublicOutage } from '../../serializers/outage.serializer';
import OutageCard from '../../components/ui/OutageCard';
import LocationAwareOutagesSection from '../../components/home/LocationAwareOutagesSection';
import HomeMapSection from '../../components/home/HomeMapSection';

export const revalidate = 0; // Dynamic server component

export default async function HomePage() {
  let stats = {
    activeOutages: 0,
    upcomingShutdowns: 0,
    restoredToday: 0,
    emergencyOutages: 0,
    totalOutages: 0,
    affectedAreasCount: 0,
  };
  let activeOutagesData = { items: [] };
  let upcomingShutdownsData = { items: [] };
  let mapLocations = [];

  try {
    const [s, a, u, m] = await Promise.all([
      getOutageStatistics(),
      findOutages({
        status: 'ACTIVE',
        limit: 4,
      }),
      findOutages({
        outageType: 'PLANNED',
        status: 'SCHEDULED',
        limit: 4,
      }),
      getMapLocations(),
    ]);
    stats = s;
    activeOutagesData = a;
    upcomingShutdownsData = u;
    mapLocations = m || [];
  } catch (err) {
    console.error('[HomePage] Database query notice:', err.message);
  }

  const activeOutages = (activeOutagesData.items || []).map(serializePublicOutage);
  const upcomingShutdowns = (upcomingShutdownsData.items || []).map(serializePublicOutage);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative bg-navy-900 text-white overflow-hidden py-16 sm:py-24 border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(#1e3a8a_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-6">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              Official Electricity Department Outage Portal
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              Know Before the Power Goes Out.
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed mb-8">
              Stay informed about planned electricity shutdowns, unexpected power outages and estimated restoration times directly in your area.
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-4 mb-10">
              <Link
                href="/outages"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition-all"
              >
                Find Outages in My Area
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/map"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all"
              >
                <Map className="w-4 h-4 text-slate-950" />
                Live Outage Map
              </Link>
              <Link
                href="/planned-shutdowns"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <Calendar className="w-4 h-4 text-blue-400" />
                View Planned Shutdowns
              </Link>
            </div>

            {/* Quick Area Search bar */}
            <form action="/outages" method="GET" className="relative max-w-xl">
              <div className="flex items-center bg-white rounded-xl shadow-xl overflow-hidden p-1.5 border border-slate-300 focus-within:ring-2 focus-within:ring-blue-500">
                <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  name="search"
                  placeholder="Search by locality, village or town (e.g. Palanpur, Deesa, Ambaji)..."
                  className="w-full px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Live System Metric Indicators */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Active Disruptions
              </p>
              <p className="text-3xl font-extrabold text-rose-600">
                {stats.activeOutages}
              </p>
              <span className="text-[11px] text-slate-500">
                {stats.emergencyOutages} emergency reports
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Affected Locations
              </p>
              <p className="text-3xl font-extrabold text-amber-600">
                {stats.affectedAreasCount}
              </p>
              <span className="text-[11px] text-slate-500">
                Urban & rural sectors
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Upcoming Shutdowns
              </p>
              <p className="text-3xl font-extrabold text-blue-600">
                {stats.upcomingShutdowns}
              </p>
              <span className="text-[11px] text-slate-500">
                Scheduled maintenance
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Restored Today
              </p>
              <p className="text-3xl font-extrabold text-emerald-600">
                {stats.restoredToday}
              </p>
              <span className="text-[11px] text-slate-500">
                Supply safely re-energized
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>
      </section>

      {/* Live Geographical District Map */}
      <section id="district-map" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <HomeMapSection initialLocations={mapLocations} />
      </section>

      {/* Location-Aware Outages & Nearby Discovery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LocationAwareOutagesSection />
      </section>

      {/* Current Active Outages Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <h2 className="text-2xl font-bold text-slate-900">
                Current Outages & Ongoing Repairs
              </h2>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Active disruptions currently receiving attention from departmental line crews.
            </p>
          </div>
          <Link
            href="/outages"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            View All Outages &rarr;
          </Link>
        </div>

        {activeOutages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeOutages.map((outage) => (
              <OutageCard key={outage.id} outage={outage} />
            ))}
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-base font-bold text-emerald-900">
              No Active Grid Interuptions
            </h3>
            <p className="text-sm text-emerald-700 mt-1 max-w-md mx-auto">
              Electricity supply is currently stable across all monitored feeder networks.
            </p>
          </div>
        )}
      </section>

      {/* Upcoming Planned Shutdowns Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Upcoming Planned Maintenance Schedules
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Advance notifications of scheduled shutdowns for transformer overhaul and grid upgrades.
            </p>
          </div>
          <Link
            href="/planned-shutdowns"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            View Full Maintenance Schedule &rarr;
          </Link>
        </div>

        {upcomingShutdowns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingShutdowns.map((outage) => (
              <OutageCard key={outage.id} outage={outage} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600">
              No planned shutdowns are currently scheduled for the coming 48 hours.
            </p>
          </div>
        )}
      </section>

      {/* How it Works Section */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs uppercase tracking-wider font-bold text-blue-600 mb-2">
              Transparent Operations
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900">
              How PowerGrid Keeps Residents Informed
            </h3>
            <p className="text-slate-600 mt-2 text-sm">
              Connecting distribution engineers directly with residential communities during supply events.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center mx-auto mb-4 text-lg">
                1
              </div>
              <h4 className="font-bold text-slate-900 mb-1 text-base">
                Engineering Publication
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Authorized engineers publish maintenance schedules and emergency line tripping incidents.
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center mx-auto mb-4 text-lg">
                2
              </div>
              <h4 className="font-bold text-slate-900 mb-1 text-base">
                Geographical Mapping
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Outages are linked to specific feeders, cities, villages, and localities for localized discovery.
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center mx-auto mb-4 text-lg">
                3
              </div>
              <h4 className="font-bold text-slate-900 mb-1 text-base">
                Restoration Estimates
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Field repair progress updates and indicative restoration timeframes are communicated in real time.
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center mx-auto mb-4 text-lg">
                4
              </div>
              <h4 className="font-bold text-slate-900 mb-1 text-base">
                Verification & Audit
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every restoration event is time-stamped and preserved in permanent audit logs for accountability.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

