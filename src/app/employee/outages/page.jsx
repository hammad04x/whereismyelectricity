'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  Plus,
  Calendar,
  AlertTriangle,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import StatusBadge from '../../../components/ui/StatusBadge';
import PriorityBadge from '../../../components/ui/PriorityBadge';

export default function EmployeeOutagesListPage() {
  const [loading, setLoading] = useState(true);
  const [outages, setOutages] = useState([]);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [outageType, setOutageType] = useState('');

  const fetchOutages = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (status) query.set('status', status);
      if (outageType) query.set('outageType', outageType);
      query.set('limit', '50');

      const res = await fetch(`/api/v1/employee/outages?${query.toString()}`);
      const data = await res.json();
      if (data.success) {
        setOutages(data.data || []);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutages();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchOutages();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Department Outage Records ({total})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete database of emergency incidents, scheduled shutdowns, and restored operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/employee/outages/new-emergency"
            className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            New Emergency
          </Link>
          <Link
            href="/employee/outages/new-planned"
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            Schedule Shutdown
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref #, title, reason..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <select
              value={outageType}
              onChange={(e) => setOutageType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Outage Types</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="PLANNED">Planned</option>
            </select>
          </div>

          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="RESTORATION_ESTIMATED">RESTORATION_ESTIMATED</option>
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="RESTORED">RESTORED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            Filter Records
          </button>
        </form>
      </div>

      {/* Table view */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Loading outage records...
          </div>
        ) : outages.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Ref / Type</th>
                  <th className="px-5 py-3.5">Title & Coverage</th>
                  <th className="px-5 py-3.5">Timeline</th>
                  <th className="px-5 py-3.5">Priority / Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {outages.map((outage) => (
                  <tr key={outage.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-900 block">
                        {outage.outageNumber}
                      </span>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          outage.outageType === 'EMERGENCY'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {outage.outageType}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="font-bold text-slate-900 block max-w-xs truncate">
                        {outage.title}
                      </span>
                      <span className="text-[11px] text-slate-500 block max-w-xs truncate">
                        Areas: {outage.affectedAreas?.map((a) => a.areaName).join(', ') || 'N/A'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="text-slate-500 block text-[11px]">
                        Start:{' '}
                        {outage.actualStartAt || outage.scheduledStartAt
                          ? new Date(
                              outage.actualStartAt || outage.scheduledStartAt
                            ).toLocaleDateString()
                          : 'N/A'}
                      </span>
                      <span className="text-amber-700 font-semibold text-[11px]">
                        Target:{' '}
                        {outage.actualRestorationAt || outage.estimatedRestorationAt
                          ? new Date(
                              outage.actualRestorationAt || outage.estimatedRestorationAt
                            ).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'N/A'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        <StatusBadge status={outage.status} />
                        <PriorityBadge priority={outage.priority} />
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/employee/outages/${outage.id}`}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-semibold text-xs transition-colors inline-block"
                      >
                        Manage &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-slate-500">
            No outage records found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
}

