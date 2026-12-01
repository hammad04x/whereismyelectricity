import React from 'react';
import Link from 'next/link';
import { Zap, ShieldCheck, PhoneCall, Info } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Column 1: Brand & Purpose */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white">
                <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
              </div>
              <span className="font-bold text-white tracking-tight text-base">
                POWERGRID
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Centralized electricity outage announcements, maintenance schedules,
              and estimated restoration information directly from regional distribution units.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] bg-slate-800 text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> Official Utility Platform
              </span>
            </div>
          </div>

          {/* Column 2: Resident Services */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Resident Services
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/map" className="hover:text-white transition-colors text-amber-400 font-medium">
                  Interactive Outage Map
                </Link>
              </li>
              <li>
                <Link href="/outages" className="hover:text-white transition-colors">
                  Current Electricity Outages
                </Link>
              </li>
              <li>
                <Link
                  href="/planned-shutdowns"
                  className="hover:text-white transition-colors"
                >
                  Planned Shutdown Schedules
                </Link>
              </li>
              <li>
                <Link href="/areas" className="hover:text-white transition-colors">
                  Find Your Area & Feeder
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  How Restoration Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Important Transparency Principle */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Operational Principle
            </h4>
            <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700/60 text-[11px] text-slate-300 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                <Info className="w-3.5 h-3.5" />
                Information Platform Notice
              </div>
              <p className="leading-relaxed">
                Outage information and estimated restoration times are published by authorized
                divisional engineers. Restoration estimates are indicative based on field assessments.
              </p>
            </div>
          </div>

          {/* Column 4: Department Access */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Department Portal
            </h4>
            <p className="text-xs text-slate-400 mb-3">
              Authorized electricity department engineers and substation managers only.
            </p>
            <Link
              href="/employee-login"
              className="inline-block px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              Sign In to Employee Portal &rarr;
            </Link>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
          <p>&copy; {new Date().getFullYear()} PowerGrid Electricity Information System. All rights reserved.</p>
          <div className="flex gap-4">
            <span>Server Timezone: Asia/Kolkata (IST)</span>
            <span>Zero-Data-Loss Architecture</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

