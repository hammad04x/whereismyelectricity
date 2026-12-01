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
import { cleanOutageTitle, cleanUpdateMessage } from '../../lib/formatters';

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
      className={`rounded-sm border bg-white shadow-xs hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col justify-between ${
        isEmergency ? 'border-red-200/90' : 'border-gray-200/90'
      }`}
    >
      <div className="p-5">
        {/* Top bar: Type, Outage Number, Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xs text-[11px] font-semibold border ${
                isEmergency
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-teal-50 text-primary border-teal-200'
              }`}
            >
              {isEmergency ? (
                <AlertTriangle className="w-3 h-3 text-red-600" />
              ) : (
                <Calendar className="w-3 h-3 text-primary" />
              )}
              {outage.outageType}
            </span>
            <span className="text-xs font-mono text-gray-500">
              {outage.outageNumber}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <PriorityBadge priority={outage.priority} />
            <StatusBadge status={outage.status} />
          </div>
        </div>

        {/* Title & Reason */}
        <h3 className="text-base font-semibold text-gray-900 mb-1 hover:text-primary transition-colors">
          <Link href={`/outages/${outage.id}`}>{cleanOutageTitle(outage.title)}</Link>
        </h3>
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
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
          <div className="text-xs border-l-2 border-primary pl-2.5 py-0.5 text-gray-600 bg-teal-50/40 rounded-r">
            <span className="font-semibold text-gray-800">Update: </span>
            {cleanUpdateMessage(latestUpdate.message)}
          </div>
        )}
      </div>

      {/* Card Footer Link */}
      <div className="border-t border-gray-100 px-5 py-3 bg-gray-50/50 flex items-center justify-between text-xs font-medium text-primary">
        <Link
          href={`/outages/${outage.id}`}
          className="flex items-center gap-1 hover:underline"
        >
          View Full Timeline & Updates
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
        {outage.department && (
          <span className="text-gray-400 text-[11px] truncate max-w-[150px]">
            {outage.department.name}
          </span>
        )}
      </div>
    </div>
  );
}

