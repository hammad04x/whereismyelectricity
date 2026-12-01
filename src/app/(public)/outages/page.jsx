import React from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  AlertTriangle,
  RotateCcw,
  MapPin,
  Calendar,
} from 'lucide-react';
import { findOutages } from '../../../repositories/outage.repository';
import { findAreas, getMapLocations } from '../../../repositories/geography.repository';
import { serializePublicOutage } from '../../../serializers/outage.serializer';
import OutagesViewContainer from '../../../components/public/OutagesViewContainer';

export const revalidate = 0;

export default async function OutagesPage({ searchParams }) {
  const search = searchParams?.search || '';
  const status = searchParams?.status || '';
  const outageType = searchParams?.outageType || '';
  const areaId = searchParams?.areaId || '';
  const page = parseInt(searchParams?.page || '1', 10);

  const [outagesData, allAreas, mapLocations] = await Promise.all([
    findOutages({
      search,
      status: status || null,
      outageType: outageType || null,
      areaId: areaId || null,
      page,
      limit: 12,
    }),
    findAreas({ limit: 100 }),
    getMapLocations(),
  ]);

  const outages = outagesData.items.map(serializePublicOutage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Current Electricity Outages & Maintenance
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Explore active electrical disruptions, upcoming shutdowns and recently completed restoration work across Banaskantha.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <form method="GET" action="/outages" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search keyword..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Outage Type */}
          <div>
            <select
              name="outageType"
              defaultValue={outageType}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Outage Types</option>
              <option value="EMERGENCY">Emergency Tripping / Fault</option>
              <option value="PLANNED">Planned Maintenance</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <select
              name="status"
              defaultValue={status}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active Disruption</option>
              <option value="RESTORATION_ESTIMATED">Repair In Progress</option>
              <option value="SCHEDULED">Scheduled Maintenance</option>
              <option value="RESTORED">Restored</option>
            </select>
          </div>

          {/* Area Selector */}
          <div>
            <select
              name="areaId"
              defaultValue={areaId}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Areas</option>
              {allAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.taluka || a.city?.taluka || a.village?.taluka || 'Banaskantha'})
                </option>
              ))}
            </select>
          </div>

          {/* Filter & Reset Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              Apply Filter
            </button>
            <Link
              href="/outages"
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </Link>
          </div>
        </form>
      </div>

      {/* Dual Cards / Map View Container */}
      <OutagesViewContainer outages={outages} mapLocations={mapLocations} />

      {/* Pagination */}
      {outagesData.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: outagesData.totalPages }, (_, i) => i + 1).map((p) => {
            const isCurrent = p === outagesData.page;
            return (
              <Link
                key={p}
                href={`/outages?page=${p}${search ? `&search=${search}` : ''}${
                  status ? `&status=${status}` : ''
                }${outageType ? `&outageType=${outageType}` : ''}${
                  areaId ? `&areaId=${areaId}` : ''
                }`}
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

