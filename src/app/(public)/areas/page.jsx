import React from 'react';
import Link from 'next/link';
import { MapPin, Search, ChevronRight, Zap } from 'lucide-react';
import { findAreas } from '../../../repositories/geography.repository';

export const revalidate = 0;

export default async function AreasPage({ searchParams }) {
  const search = searchParams?.search || '';
  const areas = await findAreas({ search, limit: 100 });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Find Your Locality & Coverage Area
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Select your area or locality to inspect local substation feeders, active disruptions, and upcoming maintenance schedules.
        </p>

        {/* Search */}
        <form action="/areas" method="GET" className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search area name, locality, or PIN code..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Search
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {areas.map((area) => (
          <Link
            key={area.id}
            href={`/areas/${area.id}`}
            className="p-5 rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div>
              <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-500" />
                {area.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {area.city?.name || area.village?.name || 'Locality'}
                {area.city?.district?.name ? `, ${area.city.district.name}` : ''}
                {area.postalCode ? ` • PIN ${area.postalCode}` : ''}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}

