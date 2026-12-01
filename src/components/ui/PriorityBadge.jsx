import React from 'react';

const PRIORITY_CONFIG = {
  LOW: 'bg-blue-50 text-blue-700 border-blue-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  CRITICAL: 'bg-red-50 text-red-700 border-red-200',
};

export default function PriorityBadge({ priority, className = '' }) {
  const classes = PRIORITY_CONFIG[priority] || 'bg-gray-100 text-gray-700 border-gray-200';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-medium border whitespace-nowrap ${classes} ${className}`}
    >
      {priority}
    </span>
  );
}
