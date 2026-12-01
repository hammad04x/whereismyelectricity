'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Building,
  AlertTriangle,
  Calendar,
  FileText,
  RotateCcw,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import KpiCard from '../../../components/ui/KpiCard';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-900/95 text-white border border-gray-800 rounded-sm shadow-xl p-2.5 text-xs">
      {label && (
        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-1 border-b border-gray-800 pb-1">
          {label}
        </div>
      )}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4">
          <span className="text-gray-300">{entry.name}:</span>
          <span className="font-semibold text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = () => {
    setRefreshing(true);
    fetch('/api/v1/admin/dashboard')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded-xs" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-4 rounded-sm border border-gray-100 h-[120px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-sm border border-gray-100 h-72" />
          <div className="bg-white rounded-sm border border-gray-100 h-72" />
        </div>
      </div>
    );
  }

  const outageStatusData = [
    { name: 'Active Faults', value: data?.activeOutages || 0, color: '#ee4544' },
    { name: 'Planned Maintenance', value: data?.plannedOutages || 0, color: '#0D7C70' },
    { name: 'Restored', value: data?.restoredOutages || 0, color: '#10b981' },
  ];

  const totalStatusCount = outageStatusData.reduce((acc, item) => acc + item.value, 0);

  const overviewBars = [
    { metric: 'Active', count: data?.activeOutages || 0 },
    { metric: 'Emergency', count: data?.emergencyOutages || 0 },
    { metric: 'Planned', count: data?.plannedOutages || 0 },
    { metric: 'Restored', count: data?.restoredOutages || 0 },
    { metric: 'Staff', count: data?.activeEmployees || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Title & Compact Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="header">System Overview</h1>
          <p className="header-title">
            Monitor distribution departments, grid events, workforce access, and system audit records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-sm shadow-xs hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin text-primary' : 'text-gray-500'} />
            <span>Refresh</span>
          </button>

          <Link
            href="/admin/employees"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-sm shadow-xs hover:bg-gray-50 transition-colors"
          >
            <Users size={13} className="text-primary" />
            <span>Manage Workforce</span>
          </Link>

          <Link
            href="/admin/recovery"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-sm brand-btn-primary shadow-xs"
          >
            <RotateCcw size={13} />
            <span>Record Recovery</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          Network & Workforce Metrics
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Active Employees"
            value={`${data?.activeEmployees || 0} / ${data?.totalEmployees || 0}`}
            tooltip="Active verified portal user accounts across all divisions."
            link="/admin/employees"
            icon={Users}
            bg="bg-teal-50"
            iconColor="text-primary"
          />

          <KpiCard
            title="Departments"
            value={data?.totalDepartments || 0}
            tooltip="Authorized UGVCL & GETCO distribution divisions."
            link="/admin/departments"
            icon={Building}
            bg="bg-amber-50"
            iconColor="text-amber-600"
          />

          <KpiCard
            title="Active Grid Outages"
            value={data?.activeOutages || 0}
            tooltip={`${data?.emergencyOutages || 0} active emergency line or feeder breakdowns.`}
            link="/employee/outages"
            icon={AlertTriangle}
            bg="bg-red-50"
            iconColor="text-red-600"
            valueColor="text-red-600"
          />

          <KpiCard
            title="Planned Shutdowns"
            value={data?.plannedOutages || 0}
            tooltip={`${data?.restoredOutages || 0} incidents successfully restored in record.`}
            link="/admin/audit-logs"
            icon={Calendar}
            bg="bg-emerald-50"
            iconColor="text-emerald-600"
          />
        </div>
      </section>

      {/* Analytics Breakdown Charts (Recharts matching PerformanceSection) */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          Grid Status Breakdown
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Chart 1: Outage Status Donut + Legend */}
          <div className="bg-white p-4 sm:p-5 rounded-sm border border-gray-200/90 shadow-xs flex flex-col justify-between">
            <div className="pb-3 border-b border-gray-100 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                  Outage Lifecycle Share
                </h3>
                <p className="text-[11px] text-gray-500">
                  Distribution across active, scheduled, and restored states
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-primary border border-teal-100">
                {totalStatusCount} Total Tracked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-4">
              <div className="sm:col-span-6 h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outageStatusData.some((d) => d.value > 0) ? outageStatusData : [{ name: 'No Outages', value: 1, color: '#e5e7eb' }]}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {(outageStatusData.some((d) => d.value > 0)
                        ? outageStatusData
                        : [{ name: 'No Outages', value: 1, color: '#e5e7eb' }]
                      ).map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="sm:col-span-6 space-y-2.5">
                {outageStatusData.map((item) => (
                  <div
                    key={item.name}
                    className="p-2.5 bg-gray-50/80 rounded-sm border border-gray-100 border-l-4 flex items-center justify-between"
                    style={{ borderLeftColor: item.color }}
                  >
                    <span className="text-xs font-medium text-gray-600">{item.name}</span>
                    <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 2: Operational Activity Bar Chart */}
          <div className="bg-white p-4 sm:p-5 rounded-sm border border-gray-200/90 shadow-xs flex flex-col justify-between">
            <div className="pb-3 border-b border-gray-100 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                  Operational Summary
                </h3>
                <p className="text-[11px] text-gray-500">
                  Live comparison across outages and field personnel
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-100">
                Real-Time DB
              </span>
            </div>

            <div className="h-56 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overviewBars} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Records" fill="#0D7C70" radius={[3, 3, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Recent System Audit Events Table matching CommonTable / PlatformBreakdown */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Recent Audit Events
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
          >
            Full Audit Ledger <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="bg-white rounded-sm border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 uppercase tracking-wider font-semibold">
                  <th className="px-4 py-3 whitespace-nowrap">Action</th>
                  <th className="px-4 py-3 whitespace-nowrap">Entity</th>
                  <th className="px-4 py-3 whitespace-nowrap">Actor</th>
                  <th className="px-4 py-3 whitespace-nowrap">IP Address</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {data?.recentAuditLogs?.length > 0 ? (
                  data.recentAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-mono text-[11px] font-semibold bg-gray-100 text-gray-800 px-2 py-0.5 rounded-sm border border-gray-200">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-700">
                        {log.entityType}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-gray-500">
                        {log.actorId ? log.actorId.slice(0, 12) + '...' : 'SYSTEM'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-gray-500">
                        {log.ipAddress || '127.0.0.1'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap text-gray-500">
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400 text-xs italic">
                      No recent administrative audit events logged.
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
