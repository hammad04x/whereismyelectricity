import React from 'react';
import { Calendar } from 'lucide-react';
import { findOutages } from '../../../repositories/outage.repository';
import { getMapLocations } from '../../../repositories/geography.repository';
import { serializePublicOutage } from '../../../serializers/outage.serializer';
import PlannedShutdownsViewContainer from '../../../components/public/PlannedShutdownsViewContainer';

export const revalidate = 0;

export default async function PlannedShutdownsPage() {
  const [result, mapLocations] = await Promise.all([
    findOutages({
      outageType: 'PLANNED',
      sortBy: 'scheduledStartAt',
      sortOrder: 'asc',
      limit: 30,
    }),
    getMapLocations(),
  ]);

  const outages = result.items.map(serializePublicOutage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-2">
          <Calendar className="w-3.5 h-3.5" />
          Advance Maintenance Schedule
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Planned Electricity Shutdowns
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Scheduled preventive overhauls, transformer servicing, and vegetation clearance across Banaskantha District.
        </p>
      </div>

      {/* Connected Cards / Map View */}
      <PlannedShutdownsViewContainer outages={outages} mapLocations={mapLocations} />
    </div>
  );
}

