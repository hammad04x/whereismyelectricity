'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import StatusBadge from '../../../components/ui/StatusBadge';
import PriorityBadge from '../../../components/ui/PriorityBadge';
import KpiCard from '../../../components/ui/KpiCard';
import { cleanOutageTitle, formatIndianDateTime } from '../../../lib/formatters';

export default function EmployeeDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [outages, setOutages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [statsRes, outagesRes] = await Promise.all([
        fetch('/api/v1/public/statistics'),
        fetch('/api/v1/employee/outages?limit=10'),
      ]);

      const statsData = await statsRes.json();
      const outagesData = await outagesRes.json();

      if (statsData.success) setStats(statsData.data);
      if (outagesData.success) setOutages(outagesData.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded-xs" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-4 rounded-sm border border-gray-100 h-[120px]" />
          ))}
        </div>
        <div className="bg-white rounded-sm border border-gray-100 h-64" />
      </div>
    );
  }

  const activeOutages = outages.filter(
    (o) => o.status === 'ACTIVE' || o.status === 'RESTORATION_ESTIMATED'
  );
  const scheduledOutages = outages.filter((o) => o.status === 'SCHEDULED');

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions matching HeaderActions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="header">Operations Overview</h1>
          <p className="header-title">
            Manage departmental outages, restoration progress, and maintenance schedules
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-sm shadow-xs hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin text-primary' : 'text-gray-500'} />
            <span>Refresh</span>
          </button>

          <Link
            href="/employee/outages/new-emergency"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 hover:bg-red-600 hover:text-white rounded-sm transition-colors"
          >
            <AlertTriangle size={13} />
            <span>Report Emergency</span>
          </Link>

          <Link
            href="/employee/outages/new-planned"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-sm brand-btn-primary shadow-xs"
          >
            <Calendar size={13} />
            <span>Schedule Shutdown</span>
          </Link>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          Division Grid Status
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Active Faults"
            value={stats?.activeOutages || 0}
            tooltip="Active supply disruptions requiring field restoration."
            link="/employee/outages"
            icon={AlertTriangle}
            bg="bg-red-50"
            iconColor="text-red-600"
            valueColor="text-red-600"
          />

          <KpiCard
            title="Upcoming Shutdowns"
            value={stats?.upcomingShutdowns || 0}
            tooltip="Advance scheduled preventive maintenance windows."
            link="/employee/outages"
            icon={Calendar}
            bg="bg-teal-50"
            iconColor="text-primary"
          />

          <KpiCard
            title="Restored Today"
            value={stats?.restoredToday || 0}
            tooltip="Supply events restored and verified today."
            subtext="Supply re-energized"
            icon={CheckCircle2}
            bg="bg-emerald-50"
            iconColor="text-emerald-600"
            valueColor="text-emerald-700"
          />

          <KpiCard
            title="Total Managed"
            value={stats?.totalOutages || 0}
            tooltip="Total historical and active outage records in system."
            link="/employee/outages"
            icon={Clock}
            bg="bg-amber-50"
            iconColor="text-amber-600"
          />
        </div>
      </section>

      {/* Active Outages Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Active Outages Requiring Updates ({activeOutages.length})
          </h2>
          <Link
            href="/employee/outages"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
          >
            All Records <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="bg-white rounded-sm border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 uppercase tracking-wider font-semibold">
                  <th className="px-4 py-3 whitespace-nowrap">Reference</th>
                  <th className="px-4 py-3">Incident & Affected Areas</th>
                  <th className="px-4 py-3 whitespace-nowrap">Priority</th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 whitespace-nowrap">Est. Restoration</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {activeOutages.length > 0 ? (
                  activeOutages.map((outage) => (
                    <tr key={outage.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono font-semibold text-primary">
                        {outage.outageNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/employee/outages/${outage.id}`}
                          className="font-semibold text-gray-900 hover:text-primary block max-w-md truncate"
                        >
                          {cleanOutageTitle(outage.title)}
                        </Link>
                        <span className="text-[11px] text-gray-500 block max-w-md truncate mt-0.5">
                          {outage.affectedAreas?.map((a) => a.areaName).join(', ') || 'Multiple areas'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <PriorityBadge priority={outage.priority} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={outage.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-gray-600">
                        {formatIndianDateTime(outage.estimatedRestorationAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/employee/outages/${outage.id}`}
                          className="inline-flex items-center px-3 py-1 rounded-xs bg-teal-50 text-primary border border-teal-200 hover:bg-primary hover:text-white font-medium text-[11px] transition-colors"
                        >
                          Manage &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400 text-xs italic">
                      No active outages pending in your division.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Upcoming Planned Shutdowns Table */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          Upcoming Scheduled Shutdowns ({scheduledOutages.length})
        </h2>

        <div className="bg-white rounded-sm border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 uppercase tracking-wider font-semibold">
                  <th className="px-4 py-3 whitespace-nowrap">Reference</th>
                  <th className="px-4 py-3">Maintenance Work</th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 whitespace-nowrap">Scheduled Start</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {scheduledOutages.length > 0 ? (
                  scheduledOutages.map((outage) => (
                    <tr key={outage.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono font-semibold text-gray-600">
                        {outage.outageNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-gray-900 block max-w-md truncate">
                          {cleanOutageTitle(outage.title)}
                        </span>
                        <span className="text-[11px] text-gray-500 block max-w-md truncate mt-0.5">
                          {outage.affectedAreas?.map((a) => a.areaName).join(', ') || 'Grid feeder'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={outage.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-gray-600">
                        {formatIndianDateTime(outage.scheduledStartAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/employee/outages/${outage.id}`}
                          className="inline-flex items-center px-3 py-1 rounded-xs bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 font-medium text-[11px] transition-colors"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400 text-xs italic">
                      No upcoming maintenance shutdowns scheduled.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
