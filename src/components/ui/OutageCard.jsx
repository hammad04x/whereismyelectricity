import React from 'react';
import Link from 'next/link';
import {
  Clock,
  MapPin,
  AlertTriangle,
  Zap,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import CardMiniMap from './CardMiniMap';

export default function OutageCard({ outage }) {
  if (!outage) return null;

  const isEmergency = outage.outageType === 'EMERGENCY';
  const latestUpdate = outage.updates?.[0];

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className={`rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col justify-between ${
        isEmergency ? 'border-red-200 ring-1 ring-red-100' : 'border-slate-200'
      }`}
    >
      <div className="p-5">
        {/* Top bar: Type, Outage Number, Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold ${
                isEmergency
                  ? 'bg-red-100 text-red-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {isEmergency ? (
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              ) : (
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
              )}
              {outage.outageType}
            </span>
            <span className="text-xs font-mono text-slate-500">
              {outage.outageNumber}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <PriorityBadge priority={outage.priority} />
            <StatusBadge status={outage.status} />
          </div>
        </div>

        {/* Title & Reason */}
        <h3 className="text-base font-bold text-slate-900 mb-1 hover:text-blue-600 transition-colors">
          <Link href={`/outages/${outage.id}`}>{outage.title}</Link>
        </h3>
        <p className="text-xs text-slate-600 mb-3 line-clamp-2">
          {outage.description || outage.reason}
        </p>

        {/* Embedded Map Inside Card Highlighting Affected Area */}
        <CardMiniMap
          areas={outage.affectedAreas}
          outageType={outage.outageType}
          status={outage.status}
        />

        {/* Affected Areas */}
        <div className="my-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-500" />
            <span>Affected Locations:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {outage.affectedAreas?.length > 0 ? (
              outage.affectedAreas.slice(0, 4).map((aa, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  {aa.areaName || aa.cityName || 'Area'}
                  {aa.cityName && aa.areaName ? ` (${aa.cityName})` : ''}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">Multiple areas</span>
            )}
            {outage.affectedAreas?.length > 4 && (
              <span className="text-xs text-slate-500 font-medium self-center">
                +{outage.affectedAreas.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Timeline Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 mb-3">
          <div>
            <span className="text-slate-500 block">
              {isEmergency ? 'Disrupted At:' : 'Scheduled Start:'}
            </span>
            <span className="font-semibold text-slate-800">
              {formatDateTime(outage.actualStartAt || outage.scheduledStartAt)}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block">
              {outage.status === 'RESTORED'
                ? 'Power Restored At:'
                : 'Est. Restoration:'}
            </span>
            <span
              className={`font-semibold ${
                outage.status === 'RESTORED'
                  ? 'text-emerald-700'
                  : 'text-amber-700'
              }`}
            >
              {formatDateTime(
                outage.actualRestorationAt || outage.estimatedRestorationAt
              )}
            </span>
          </div>
        </div>

        {/* Latest Announcement */}
        {latestUpdate && (
          <div className="text-xs border-l-2 border-blue-400 pl-2.5 py-0.5 text-slate-600 bg-blue-50/40 rounded-r">
            <span className="font-semibold text-slate-800">Update: </span>
            {latestUpdate.message}
          </div>
        )}
      </div>

      {/* Card Footer Link */}
      <div className="border-t border-slate-100 px-5 py-3 bg-slate-50/50 flex items-center justify-between text-xs font-medium text-blue-700 hover:text-blue-800">
        <Link
          href={`/outages/${outage.id}`}
          className="flex items-center gap-1 hover:underline"
        >
          View Full Timeline & Updates
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
        {outage.department && (
          <span className="text-slate-400 text-[11px]">
            {outage.department.name}
          </span>
        )}
      </div>
    </div>
  );
}

