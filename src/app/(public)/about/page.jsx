import React from 'react';
import { Zap, ShieldCheck, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          Official Information Protocol
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About the PowerGrid Platform
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl mx-auto">
          Centralizing electricity outage dissemination, maintenance planning, and restoration tracking between distribution utilities and the public.
        </p>
      </div>

      <div className="space-y-8 text-sm text-slate-700 leading-relaxed">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Our Purpose & Core Objectives
          </h2>
          <p>
            When an electrical disruption occurs, residents frequently face ambiguity regarding whether the outage is localized to their household wiring or affects an entire feeder grid.
          </p>
          <p>
            PowerGrid resolves this disconnect by establishing a single, verified communications channel directly managed by authorized electrical engineers, substation operators, and divisional supervisors.
          </p>
        </div>

        <div className="bg-amber-50/80 p-6 sm:p-8 rounded-2xl border border-amber-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            Important Operational Principle
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            PowerGrid is an information and operational communication system. It does not claim to automatically detect grid failures or measure raw physical line voltage via IoT telemetry. All announcements, schedules, and restoration timeframes are verified and authored by authorized departmental line engineers.
          </p>
          <p className="text-xs text-amber-900 leading-relaxed">
            Estimated restoration times are indicative targets based on on-site damage assessment, safety clearances, and line isolation protocols. They are not absolute guarantees.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Data Integrity & Zero-Data-Loss Architecture
          </h2>
          <p>
            PowerGrid implements strict zero-physical-deletion compliance across all operational databases. All schedule announcements, estimate adjustments, cancellations, and restoration milestones are preserved permanently with cryptographic audit trails.
          </p>
        </div>
      </div>
    </div>
  );
}

