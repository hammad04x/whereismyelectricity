'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Search, Filter, Shield, Calendar, Clock, Terminal } from 'lucide-react';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (search) q.set('search', search);
      if (action) q.set('action', action);
      if (entityType) q.set('entityType', entityType);
      q.set('limit', '50');

      const res = await fetch(`/api/v1/admin/audit-logs?${q.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.data || []);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 mb-1">
            <Shield className="w-3.5 h-3.5" /> Append-Only Immutable Ledger
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Security & Operational Audit Trail ({total})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Permanent forensic records of all outage publications, restoration updates, access events, and administrative changes.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action or entity..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Entities</option>
              <option value="OUTAGE">OUTAGE</option>
              <option value="USER">USER</option>
              <option value="AUTH">AUTH</option>
              <option value="DEPARTMENT">DEPARTMENT</option>
              <option value="SYSTEM">SYSTEM</option>
            </select>
          </div>

          <div>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">All Actions</option>
              <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
              <option value="LOGIN_FAILED">LOGIN_FAILED</option>
              <option value="CREATE_PLANNED_OUTAGE">CREATE_PLANNED_OUTAGE</option>
              <option value="CREATE_EMERGENCY_OUTAGE">CREATE_EMERGENCY_OUTAGE</option>
              <option value="UPDATE_OUTAGE_STATUS">UPDATE_OUTAGE_STATUS</option>
              <option value="RESTORE_OUTAGE">RESTORE_OUTAGE</option>
              <option value="CANCEL_OUTAGE">CANCEL_OUTAGE</option>
              <option value="CREATE_EMPLOYEE">CREATE_EMPLOYEE</option>
              <option value="RESTORE_RECORD">RESTORE_RECORD</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            Query Ledger
          </button>
        </form>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Querying immutable audit records...
          </div>
        ) : logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Action Executed</th>
                  <th className="px-5 py-3.5">Actor Attribution</th>
                  <th className="px-5 py-3.5">Target Entity</th>
                  <th className="px-5 py-3.5">Network / IP</th>
                  <th className="px-5 py-3.5 text-right">Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'short',
                        timeStyle: 'medium',
                      })}
                    </td>

                    <td className="px-5 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                        {log.action}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      <span className="font-semibold text-blue-700 block">
                        {log.actorType}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate max-w-[120px] block">
                        {log.actorId || 'SYSTEM'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-bold text-slate-700">
                        {log.entityType}
                      </span>
                      {log.entityId && (
                        <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">
                          {log.entityId}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {log.ipAddress || '127.0.0.1'}
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans font-semibold text-xs"
                      >
                        Inspect Payload
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-slate-500">
            No audit records matching criteria.
          </div>
        )}
      </div>

      {/* Payload Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-blue-600" />
                Audit Event #{selectedLog.id}
              </h3>
              <span className="text-xs font-mono font-bold text-slate-500">
                {selectedLog.action}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 font-semibold block mb-1">
                  Actor Details:
                </span>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px]">
                  Role: {selectedLog.actorType} | ActorId: {selectedLog.actorId || 'NULL'}
                  <br />
                  IP: {selectedLog.ipAddress} | User-Agent: {selectedLog.userAgent}
                </div>
              </div>

              {selectedLog.newData && (
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">
                    Recorded State (New Data):
                  </span>
                  <pre className="p-3 rounded-lg bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedLog.newData, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.previousData && (
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">
                    Previous State (Before Mutation):
                  </span>
                  <pre className="p-3 rounded-lg bg-slate-900 text-amber-300 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedLog.previousData, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

