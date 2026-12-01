import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  MapPin,
  Zap,
  Calendar,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { findAreaById } from '../../../../repositories/geography.repository';
import { findOutages } from '../../../../repositories/outage.repository';
import { serializePublicOutage } from '../../../../serializers/outage.serializer';
import OutageCard from '../../../../components/ui/OutageCard';

export const revalidate = 0;

export default async function AreaDetailsPage({ params }) {
  const { id } = params;
  const area = await findAreaById(id);

  if (!area) {
    notFound();
  }

  const [activeData, scheduledData] = await Promise.all([
    findOutages({
      areaId: area.id,
      status: 'ACTIVE',
      limit: 10,
    }),
    findOutages({
      areaId: area.id,
      status: 'SCHEDULED',
      limit: 10,
    }),
  ]);

  const activeOutages = activeData.items.map(serializePublicOutage);
  const scheduledOutages = scheduledData.items.map(serializePublicOutage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/areas"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all areas
        </Link>
      </div>

      {/* Area Summary Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              <MapPin className="w-4 h-4" />
              Locality Profile
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {area.name}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {area.city?.name ? `City: ${area.city.name}` : ''}
              {area.village?.name ? `Village: ${area.village.name}` : ''}
              {area.city?.district?.name
                ? ` • District: ${area.city.district.name}`
                : ''}
              {area.postalCode ? ` • PIN ${area.postalCode}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Current Status</span>
              <span
                className={`text-sm font-bold ${
                  activeOutages.length > 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {activeOutages.length > 0
                  ? `${activeOutages.length} Active Disruption`
                  : 'Power Supply Normal'}
              </span>
            </div>
          </div>
        </div>

        {/* Associated Feeders */}
        {area.feederAreas?.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Serving Substation Feeders
            </h3>
            <div className="flex flex-wrap gap-2">
              {area.feederAreas.map((fa) => (
                <span
                  key={fa.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs bg-slate-100 text-slate-800 font-mono font-medium"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  {fa.feeder?.name} ({fa.feeder?.feederCode})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Active Outages in this Area */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
          Active Outages in {area.name} ({activeOutages.length})
        </h2>

        {activeOutages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeOutages.map((outage) => (
              <OutageCard key={outage.id} outage={outage} />
            ))}
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center text-xs text-emerald-800 font-medium">
            No active emergency disruptions reported for this area.
          </div>
        )}
      </div>

      {/* Upcoming Scheduled Maintenance in this Area */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Upcoming Maintenance Schedules ({scheduledOutages.length})
        </h2>

        {scheduledOutages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scheduledOutages.map((outage) => (
              <OutageCard key={outage.id} outage={outage} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
            No planned maintenance shutdowns currently scheduled for {area.name}.
          </div>
        )}
      </div>
    </div>
  );
}

