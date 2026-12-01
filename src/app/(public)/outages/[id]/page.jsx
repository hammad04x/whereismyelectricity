import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Calendar,
  AlertTriangle,
  Building2,
  Phone,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { findOutageById } from '../../../../repositories/outage.repository';
import { serializePublicOutage } from '../../../../serializers/outage.serializer';
import StatusBadge from '../../../../components/ui/StatusBadge';
import PriorityBadge from '../../../../components/ui/PriorityBadge';
import OutageDetailInteractiveMap from '../../../../components/maps/OutageDetailInteractiveMap';

export const revalidate = 0;

export default async function OutageDetailsPage({ params }) {
  const { id } = params;
  const rawOutage = await findOutageById(id);

  if (!rawOutage) {
    notFound();
  }

  const outage = serializePublicOutage(rawOutage);
  const isEmergency = outage.outageType === 'EMERGENCY';
  const isRestored = outage.status === 'RESTORED';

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

  // Clean updates: deduplicate repeated messages and strip "[DEMO UPDATE]" tags
  const cleanUpdates = [];
  const seenMessages = new Set();
  (outage.updates || []).forEach((u) => {
    const rawMsg = u.message || '';
    const cleanMsg = rawMsg
      .replace(/^\[(DEMO|TEST)\s*UPDATE\]\s*/i, '')
      .trim();
    if (cleanMsg && !seenMessages.has(cleanMsg)) {
      seenMessages.add(cleanMsg);
      cleanUpdates.push({ ...u, cleanMessage: cleanMsg });
    }
  });

  // Extract clean explanation (avoid duplicating identical reason and description)
  const explanation =
    outage.description && outage.description !== outage.reason
      ? `${outage.reason ? outage.reason + '. ' : ''}${outage.description}`
      : outage.reason || outage.description || 'Power grid maintenance underway.';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Navigation */}
      <div className="mb-4">
        <Link
          href="/outages"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all outages
        </Link>
      </div>

      {/* Responsive Two-Column Layout (Zero wasted space on left/right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Essential Outage Information for Citizens (lg: 5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Main Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            {/* Header Badge Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold ${
                    isEmergency
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {isEmergency ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  ) : (
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  )}
                  {outage.outageType}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-500">
                  #{outage.outageNumber}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <PriorityBadge priority={outage.priority} />
                <StatusBadge status={outage.status} />
              </div>
            </div>

            {/* Title */}
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                {outage.title}
              </h1>
            </div>

            {/* Key Times Card (When did it go off? When will it return?) */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block mb-1">
                  {isEmergency ? 'Tripped / Disrupted' : 'Scheduled Start'}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 block">
                  {formatDateTime(
                    outage.actualStartAt || outage.scheduledStartAt
                  )}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block mb-1">
                  {isRestored ? 'Restoration Confirmed' : 'Estimated Power Back'}
                </span>
                <span
                  className={`text-xs sm:text-sm font-bold block ${
                    isRestored ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {formatDateTime(
                    outage.actualRestorationAt || outage.estimatedRestorationAt
                  )}
                </span>
              </div>
            </div>

            {/* What Happened (Plain language, no duplicate boilerplate) */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Reason & Scope
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                {explanation}
              </p>
            </div>

            {/* Affected Localities & Villages */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Affected Localities ({outage.affectedAreas?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {outage.affectedAreas?.length > 0 ? (
                  outage.affectedAreas.map((aa, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200"
                    >
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>{aa.areaName || aa.cityName || 'Area'}</span>
                      {aa.postalCode && (
                        <span className="text-slate-400 font-mono text-[10px]">
                          ({aa.postalCode})
                        </span>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">
                    Banaskantha Grid Zone
                  </span>
                )}
              </div>
            </div>

            {/* Responsible Division & Helpline */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-medium">
                  {outage.department?.name || 'UGVCL Banaskantha Division'}
                </span>
              </div>

              {outage.department?.contactPhone && (
                <a
                  href={`tel:${outage.department.contactPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {outage.department.contactPhone}</span>
                </a>
              )}
            </div>
          </div>

          {/* Operational Updates (Clean, deduplicated, no demo garbage) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Live Restoration Updates ({cleanUpdates.length})
            </h2>

            {cleanUpdates.length > 0 ? (
              <div className="relative pl-5 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {cleanUpdates.map((update, idx) => (
                  <div key={update.id || idx} className="relative">
                    <div
                      className={`absolute -left-5 top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        idx === 0 ? 'bg-blue-600 ring-2 ring-blue-100' : 'bg-slate-400'
                      }`}
                    />
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wide">
                          {update.updateType?.replace('_', ' ') || 'PROGRESS UPDATE'}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {formatDateTime(update.publishedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {update.cleanMessage}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Repair crew assigned. Live field updates will be posted here as work progresses.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Full-Height Interactive Map with Satellite View & District Boundary (lg: 7 cols) */}
        <div className="lg:col-span-7 sticky top-20">
          <OutageDetailInteractiveMap
            areas={outage.affectedAreas}
            outageType={outage.outageType}
            status={outage.status}
            outageTitle={outage.title}
            className="w-full h-[520px] lg:h-[calc(100vh-130px)] shadow-md"
          />
        </div>
      </div>
    </div>
  );
}
