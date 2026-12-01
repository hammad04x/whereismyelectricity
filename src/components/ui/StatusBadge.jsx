import React from 'react';

const STATUS_CONFIG = {
  SCHEDULED: {
    label: 'Scheduled Maintenance',
    classes: 'bg-sky-50 text-sky-800 border-sky-300',
    dot: 'bg-sky-500',
  },
  ACTIVE: {
    label: 'Outage Active',
    classes: 'bg-rose-50 text-rose-800 border-rose-300',
    dot: 'bg-rose-500 animate-ping',
  },
  RESTORATION_ESTIMATED: {
    label: 'Repair In Progress',
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
    dot: 'bg-amber-500',
  },
  RESTORED: {
    label: 'Power Restored',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-500',
  },
  CANCELLED: {
    label: 'Shutdown Cancelled',
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
    dot: 'bg-slate-400',
  },
  DRAFT: {
    label: 'Draft',
    classes: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-purple-400',
  },
};

export default function StatusBadge({ status, className = '' }) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.classes} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

