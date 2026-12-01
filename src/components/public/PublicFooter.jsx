import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="bg-white border-t border-gray-200 text-gray-600 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand & Summary */}
          <div className="space-y-3 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-7 h-7 rounded-sm bg-gradient-to-r from-one via-two to-three flex items-center justify-center text-white">
                <Zap className="w-4 h-4 fill-white" />
              </div>
              <span className="font-bold text-gray-900 tracking-tight text-base">
                POWER<span className="text-primary">GRID</span>
              </span>
            </Link>
            <p className="text-xs text-gray-500 leading-relaxed">
              Centralized electricity outage notices, planned maintenance schedules, and restoration updates for Banaskantha District.
            </p>
          </div>

          {/* Resident Services */}
          <div>
            <h4 className="font-semibold text-gray-900 text-sm mb-3">
              Resident Services
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/map" className="text-gray-600 hover:text-primary transition-colors">
                  Interactive Outage Map
                </Link>
              </li>
              <li>
                <Link href="/outages" className="text-gray-600 hover:text-primary transition-colors">
                  Current Electricity Outages
                </Link>
              </li>
              <li>
                <Link href="/planned-shutdowns" className="text-gray-600 hover:text-primary transition-colors">
                  Planned Shutdown Schedules
                </Link>
              </li>
              <li>
                <Link href="/areas" className="text-gray-600 hover:text-primary transition-colors">
                  Find Your Area &amp; Feeder
                </Link>
              </li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h4 className="font-semibold text-gray-900 text-sm mb-3">
              Information
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-gray-600 hover:text-primary transition-colors">
                  About PowerGrid
                </Link>
              </li>
              <li>
                <span className="text-gray-500">
                  Timezone: Asia/Kolkata (IST)
                </span>
              </li>
            </ul>
          </div>

          {/* Department Access */}
          <div>
            <h4 className="font-semibold text-gray-900 text-sm mb-3">
              Department Portal
            </h4>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              Authorized electricity department engineers and substation supervisors.
            </p>
            <Link
              href="/employee-login"
              className="inline-block px-3.5 py-2 rounded-sm brand-btn-primary text-xs font-medium shadow-xs"
            >
              Sign In to Staff Portal &rarr;
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100 text-center text-xs text-gray-500">
          <p suppressHydrationWarning>
            &copy; {new Date().getFullYear()} PowerGrid Electricity Information System. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
