'use client';

import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  ShieldAlert,
  Search,
  CheckCircle2,
  AlertCircle,
  Database,
  History,
} from 'lucide-react';

export default function AdminRecoveryPage() {
  const [model, setModel] = useState('outage');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });
  const [restoringId, setRestoringId] = useState(null);

  const fetchDeleted = async () => {
    setLoading(true);
    setActionMessage({ type: '', text: '' });
    try {
      const res = await fetch(`/api/v1/admin/recovery?model=${model}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeleted();
  }, [model]);

  const handleRestore = async (id) => {
    setRestoringId(id);
    setActionMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/v1/admin/recovery/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, id }),
      });

      const data = await res.json();
      if (!res.ok) {
        setActionMessage({
          type: 'error',
          text: data.message || 'Restoration failed',
        });
        setRestoringId(null);
        return;
      }

      setActionMessage({
        type: 'success',
        text: `Record successfully restored! Immutable audit log recorded.`,
      });
      fetchDeleted();
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: 'Network communication failure.',
      });
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 mb-1">
          <ShieldAlert className="w-3.5 h-3.5" /> Zero-Data-Loss Architecture
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Soft-Deleted Records & Recovery Console
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          PowerGrid enforces a strictly non-destructive zero physical deletion policy. Soft-deleted records retain complete forensic integrity and can be audited and restored here.
        </p>
      </div>

      {actionMessage.text && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            actionMessage.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {actionMessage.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Model Selection Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        {['outage', 'user', 'department', 'area', 'feeder'].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setModel(m)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
              model === m
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {m}s
          </button>
        ))}
      </div>

      {/* Deleted Items Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Querying soft-deleted {model} records...
          </div>
        ) : items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Record ID</th>
                  <th className="px-5 py-3.5">Identifier / Name</th>
                  <th className="px-5 py-3.5">Deletion Timestamp</th>
                  <th className="px-5 py-3.5">Deleted By (Actor)</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {item.id}
                    </td>

                    <td className="px-5 py-3.5 font-bold text-slate-900 font-sans whitespace-nowrap">
                      {item.title ||
                        item.fullName ||
                        item.name ||
                        item.outageNumber ||
                        item.email}
                    </td>

                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {item.deletedAt
                        ? new Date(item.deletedAt).toLocaleString()
                        : 'N/A'}
                    </td>

                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      {item.deletedBy || 'SYSTEM'}
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap font-sans">
                      <button
                        type="button"
                        disabled={restoringId === item.id}
                        onClick={() => handleRestore(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5 ml-auto disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {restoringId === item.id ? 'Restoring...' : 'Restore Record'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-slate-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800 text-sm">No Deleted {model}s</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Zero records in the {model} entity table have been soft-deleted. All records are currently active.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

