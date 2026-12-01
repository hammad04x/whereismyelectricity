'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Building,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FileText,
  RotateCcw,
  Shield,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/admin/dashboard')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-xs font-semibold text-slate-500">
        Aggregating system-wide administrative statistics...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 mb-1">
            <Shield className="w-3.5 h-3.5" /> Super Administrative Authority
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            System Administration & Network Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Global management of distribution departments, workforce access controls, and immutable audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/employees"
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5" />
            Manage Workforce
          </Link>
          <Link
            href="/admin/recovery"
            className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Zero-Deletion Console
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Employees / Accounts
            </span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {data?.activeEmployees || 0}
            <span className="text-xs font-normal text-slate-400">
              {' '}/ {data?.totalEmployees || 0} total
            </span>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
            Active verified credentials
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Departments
            </span>
            <Building className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-extrabold text-purple-700">
            {data?.totalDepartments || 0}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Regional distribution divisions
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Active Grid Outages
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-3xl font-extrabold text-rose-600">
            {data?.activeOutages || 0}
          </div>
          <span className="text-[11px] text-rose-600/80 font-semibold block mt-1">
            {data?.emergencyOutages || 0} emergency tripping
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Planned Maintenance
            </span>
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-3xl font-extrabold text-sky-700">
            {data?.plannedOutages || 0}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Advance scheduled shutdowns
          </span>
        </div>
      </div>

      {/* Recent System Audit Logs Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">
              Recent Administrative Audit Events
            </h2>
          </div>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            Open full audit ledger &rarr;
          </Link>
        </div>

        {data?.recentAuditLogs?.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {data.recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                      {log.action}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Entity: {log.entityType}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Actor: {log.actorId ? `ID: ${log.actorId}` : 'SYSTEM'} • IP: {log.ipAddress || '127.0.0.1'}
                  </span>
                </div>

                <span className="text-[11px] text-slate-500 whitespace-nowrap self-start sm:self-center">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-500">
            No recent audit events captured.
          </div>
        )}
      </div>
    </div>
  );
}

