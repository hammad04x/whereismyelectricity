'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  RefreshCw,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import StatusBadge from '../../../components/ui/StatusBadge';
import PriorityBadge from '../../../components/ui/PriorityBadge';

export default function EmployeeDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [outages, setOutages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [statsRes, outagesRes] = await Promise.all([
        fetch('/api/v1/public/statistics'),
        fetch('/api/v1/employee/outages?limit=8'),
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
      <div className="flex items-center justify-center p-12 text-xs font-semibold text-slate-500">
        Loading operational metrics...
      </div>
    );
  }

  const activeOutages = outages.filter(
    (o) => o.status === 'ACTIVE' || o.status === 'RESTORATION_ESTIMATED'
  );
  const scheduledOutages = outages.filter((o) => o.status === 'SCHEDULED');

  return (
    <div className="space-y-8">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Distribution Operations Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time control center for field restoration, shutdown announcements, and public notifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 shadow-sm transition-colors text-xs flex items-center gap-1.5"
            title="Refresh metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <Link
            href="/employee/outages/new-emergency"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-sm transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Report Emergency Outage
          </Link>

          <Link
            href="/employee/outages/new-planned"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            Schedule Shutdown
          </Link>
        </div>
      </div>

      {/* Operational Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block uppercase">
              Active Faults
            </span>
            <span className="text-3xl font-extrabold text-rose-600">
              {stats?.activeOutages || 0}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Requiring line restoration
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block uppercase">
              Upcoming Shutdowns
            </span>
            <span className="text-3xl font-extrabold text-blue-600">
              {stats?.upcomingShutdowns || 0}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Scheduled maintenance
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block uppercase">
              Restored Today
            </span>
            <span className="text-3xl font-extrabold text-emerald-600">
              {stats?.restoredToday || 0}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Normal supply re-energized
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block uppercase">
              Total Managed
            </span>
            <span className="text-3xl font-extrabold text-slate-800">
              {stats?.totalOutages || 0}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Historical outages in record
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Active Outages requiring immediate updates */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <h2 className="text-base font-bold text-slate-900">
              Active Outages Requiring Restoration Updates ({activeOutages.length})
            </h2>
          </div>
          <Link
            href="/employee/outages"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            View all records &rarr;
          </Link>
        </div>

        {activeOutages.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {activeOutages.map((outage) => (
              <div
                key={outage.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-slate-500">
                      {outage.outageNumber}
                    </span>
                    <PriorityBadge priority={outage.priority} />
                    <StatusBadge status={outage.status} />
                  </div>

                  <h3 className="font-bold text-sm text-slate-900">
                    <Link
                      href={`/employee/outages/${outage.id}`}
                      className="hover:text-blue-600"
                    >
                      {outage.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-1">
                    {outage.reason}
                  </p>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {outage.affectedAreas?.map((a) => a.areaName).join(', ') ||
                        'Multiple areas'}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>
                      Target:{' '}
                      <strong className="text-amber-700">
                        {outage.estimatedRestorationAt
                          ? new Date(outage.estimatedRestorationAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Pending assessment'}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <Link
                    href={`/employee/outages/${outage.id}`}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
                  >
                    Manage & Update &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-500">
            No emergency or active outages pending in your department.
          </div>
        )}
      </div>

      {/* Upcoming Scheduled Maintenance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            Upcoming Scheduled Shutdowns ({scheduledOutages.length})
          </h2>
        </div>

        {scheduledOutages.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {scheduledOutages.map((outage) => (
              <div
                key={outage.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50/50"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-slate-500">
                      {outage.outageNumber}
                    </span>
                    <StatusBadge status={outage.status} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {outage.title}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Start:{' '}
                    {outage.scheduledStartAt
                      ? new Date(outage.scheduledStartAt).toLocaleString()
                      : 'N/A'}{' '}
                    • Areas: {outage.affectedAreas?.map((a) => a.areaName).join(', ')}
                  </p>
                </div>

                <Link
                  href={`/employee/outages/${outage.id}`}
                  className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-blue-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-500">
            No upcoming maintenance shutdowns scheduled.
          </div>
        )}
      </div>
    </div>
  );
}

