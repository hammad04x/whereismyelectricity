import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Calendar,
  AlertTriangle,
  Search,
  CheckCircle2,
  Map,
} from 'lucide-react';
import { getOutageStatistics, findOutages } from '../../repositories/outage.repository';
import { getMapLocations } from '../../repositories/geography.repository';
import { serializePublicOutage } from '../../serializers/outage.serializer';
import OutageCard from '../../components/ui/OutageCard';
import KpiCard from '../../components/ui/KpiCard';
import LocationAwareOutagesSection from '../../components/home/LocationAwareOutagesSection';
import HomeMapSection from '../../components/home/HomeMapSection';

export const revalidate = 0;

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
      findOutages({ status: 'ACTIVE', limit: 4 }),
      findOutages({ outageType: 'PLANNED', status: 'SCHEDULED', limit: 4 }),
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
    <div className="space-y-10 pb-14">
      {/* Light Editorial Hero Section */}
      <section className="bg-gradient-to-b from-[#e6f7f5] via-[#f4fbfa] to-[#fafafa] border-b border-gray-200/70 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-semibold bg-white text-primary border border-teal-200 mb-4 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Banaskantha District Electricity Outage Portal
            </span>

            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-gray-900 mb-4 leading-tight">
              Know Before the Power Goes Out.
            </h1>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-7 max-w-2xl">
              Check live electricity disruptions, planned maintenance shutdowns, and estimated restoration times across Banaskantha.
            </p>

            {/* Pill Search Bar */}
            <form action="/outages" method="GET" className="relative max-w-xl mb-6">
              <div className="flex items-center bg-white rounded-full shadow-[0_4px_20px_-4px_rgba(13,124,112,0.14)] overflow-hidden p-1.5 border border-gray-200 focus-within:border-primary transition-colors">
                <Search className="w-4 h-4 text-gray-400 ml-3.5 shrink-0" />
                <input
                  type="text"
                  name="search"
                  placeholder="Search village, town, or PIN code (e.g. Palanpur, Deesa, 385001)..."
                  className="w-full px-3 py-2 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full brand-btn-primary text-xs font-medium shrink-0"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Compact Action Links */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/map"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-medium brand-btn-primary shadow-xs"
              >
                <Map className="w-3.5 h-3.5" />
                Live Outage Map
              </Link>
              <Link
                href="/outages"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-medium bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-xs transition-colors"
              >
                Current Outages
              </Link>
              <Link
                href="/planned-shutdowns"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-medium bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-xs transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 text-primary" />
                Planned Shutdowns
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live System Metric Indicators */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Active Disruptions"
            value={stats.activeOutages}
            subtext={`${stats.emergencyOutages} emergency reports`}
            iconName="AlertTriangle"
            bg="bg-red-50"
            iconColor="text-red-600"
            valueColor="text-red-600"
          />
          <KpiCard
            title="Affected Locations"
            value={stats.affectedAreasCount}
            subtext="Urban & rural sectors"
            iconName="MapPin"
            bg="bg-amber-50"
            iconColor="text-amber-600"
          />
          <KpiCard
            title="Upcoming Shutdowns"
            value={stats.upcomingShutdowns}
            subtext="Scheduled maintenance"
            iconName="Calendar"
            bg="bg-teal-50"
            iconColor="text-primary"
          />
          <KpiCard
            title="Restored Today"
            value={stats.restoredToday}
            subtext="Supply re-energized"
            iconName="CheckCircle2"
            bg="bg-emerald-50"
            iconColor="text-emerald-600"
            valueColor="text-emerald-700"
          />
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="header">Current Outages &amp; Ongoing Repairs</h2>
            <p className="header-title">
              Active disruptions currently receiving attention from line crews
            </p>
          </div>
          <Link
            href="/outages"
            className="text-xs font-semibold text-primary hover:underline"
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
          <div className="bg-white border border-gray-200 rounded-sm p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-gray-900">
              No Active Grid Interruptions
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Electricity supply is stable across all monitored feeder networks.
            </p>
          </div>
        )}
      </section>

      {/* Upcoming Planned Shutdowns Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="header">Upcoming Planned Maintenance</h2>
            <p className="header-title">
              Advance notices of scheduled shutdowns for transformer servicing and upgrades
            </p>
          </div>
          <Link
            href="/planned-shutdowns"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Full Maintenance Schedule &rarr;
          </Link>
        </div>

        {upcomingShutdowns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingShutdowns.map((outage) => (
              <OutageCard key={outage.id} outage={outage} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-sm p-8 text-center">
            <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-xs text-gray-600">
              No planned shutdowns scheduled for the coming 48 hours.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
