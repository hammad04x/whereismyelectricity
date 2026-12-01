'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Info,
  AlertTriangle,
  MapPin,
  Calendar,
  CheckCircle2,
  Users,
  Building,
  Clock,
} from 'lucide-react';

const ICON_MAP = {
  AlertTriangle,
  MapPin,
  Calendar,
  CheckCircle2,
  Users,
  Building,
  Clock,
};

/**
 * KPI Card styled consistently with the Wheyer admin dashboard:
 * White rounded-sm card, subtle corner ambient glow, clean Info tooltip,
 * bold dark metric figure, optional "View details" link, and right circular icon badge.
 */
export default function KpiCard({
  title,
  value,
  subtext = '',
  tooltip = '',
  link = '',
  linkLabel = 'View details',
  icon: Icon,
  iconName = '',
  bg = 'bg-teal-50',
  iconColor = 'text-primary',
  valueColor = 'text-gray-900',
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const ResolvedIcon = Icon || (iconName ? ICON_MAP[iconName] : null);

  return (
    <div className="relative bg-white rounded-sm border border-gray-100 shadow-xs p-4 flex flex-col justify-between hover:shadow-md transition duration-200 w-full min-w-0 min-h-[120px] group">
      {/* Confined subtle ambient glow matching KpiSection */}
      <div className="absolute inset-0 rounded-sm overflow-hidden pointer-events-none">
        <div
          className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl opacity-25 ${bg}`}
        />
      </div>

      {/* Top row: Title on left, optional Tooltip trigger on right */}
      <div className="flex items-center justify-between gap-2 z-10 relative">
        <p className="text-xs sm:text-sm text-gray-500 font-medium truncate" title={title}>
          {title}
        </p>

        {tooltip && (
          <div className="relative shrink-0">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => setShowTooltip((prev) => !prev)}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label={`Info about ${title}`}
            >
              <Info size={14} />
            </button>

            {showTooltip && (
              <div
                role="tooltip"
                className="absolute right-0 top-7 w-56 p-2.5 bg-gray-900 text-white text-[11px] font-normal rounded-sm shadow-xl leading-relaxed z-50 border border-gray-800"
              >
                {tooltip}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom row: Metric & action link on left, circular icon badge on right */}
      <div className="flex items-end justify-between gap-2 mt-3 z-10 relative">
        <div className="min-w-0 flex-1 pr-2">
          <h3
            className={`text-xl sm:text-2xl font-semibold tracking-tight truncate ${valueColor}`}
            title={String(value)}
          >
            {value}
          </h3>

          {link ? (
            <Link
              href={link}
              className="text-[11px] font-semibold text-primary hover:underline mt-1 inline-flex items-center gap-1 transition-colors"
            >
              {linkLabel} &rarr;
            </Link>
          ) : subtext ? (
            <p className="text-[11px] text-gray-400 mt-1 truncate">{subtext}</p>
          ) : null}
        </div>

        {ResolvedIcon && (
          <div
            className={`w-11 h-11 flex items-center justify-center rounded-full shrink-0 ${bg} ${iconColor} transition-transform duration-200 group-hover:scale-105 shadow-2xs`}
          >
            <ResolvedIcon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

