import React from 'react';

const PRIORITY_CONFIG = {
  LOW: 'text-slate-600 bg-slate-100 border-slate-200',
  MEDIUM: 'text-blue-700 bg-blue-50 border-blue-200',
  HIGH: 'text-amber-700 bg-amber-50 border-amber-200',
  CRITICAL: 'text-red-700 bg-red-50 border-red-200 font-bold',
};

export default function PriorityBadge({ priority, className = '' }) {
  const classes = PRIORITY_CONFIG[priority] || 'text-slate-600 bg-slate-100';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${classes} ${className}`}
    >
      {priority}
    </span>
  );
}

