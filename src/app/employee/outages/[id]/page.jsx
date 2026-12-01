'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCcw,
  Send,
  XCircle,
  MapPin,
  Building,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import StatusBadge from '../../../../components/ui/StatusBadge';
import PriorityBadge from '../../../../components/ui/PriorityBadge';

export default function EmployeeOutageControlPage({ params }) {
  const { id } = params;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [outage, setOutage] = useState(null);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Status update form states
  const [newStatus, setNewStatus] = useState('RESTORATION_ESTIMATED');
  const [updateMessage, setUpdateMessage] = useState('');
  const [newEstimate, setNewEstimate] = useState('');
  const [updating, setUpdating] = useState(false);

  // Restore form states
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState(
    'Fault isolated and repaired. Grid line re-energized. Normal power supply restored.'
  );

  // Cancel form states
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const loadOutage = async () => {
    try {
      const res = await fetch(`/api/v1/employee/outages/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to load outage');
        return;
      }
      setOutage(data.data);
      if (data.data.estimatedRestorationAt) {
        setNewEstimate(
          new Date(data.data.estimatedRestorationAt).toISOString().slice(0, 16)
        );
      }
    } catch (err) {
      setError('Network communication failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOutage();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    setActionSuccess('');

    try {
      const payload = {
        newStatus,
        message: updateMessage,
        newEstimatedRestorationAt: newEstimate
          ? new Date(newEstimate).toISOString()
          : null,
      };

      const res = await fetch(`/api/v1/employee/outages/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update status');
        setUpdating(false);
        return;
      }

      setActionSuccess('Outage status and restoration estimate updated!');
      setUpdateMessage('');
      setOutage(data.data);
    } catch (err) {
      setError('Network communication failure');
    } finally {
      setUpdating(false);
    }
  };

  const handleRestore = async () => {
    setUpdating(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/employee/outages/${id}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: restoreMessage }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to mark as restored');
        setUpdating(false);
        setShowRestoreModal(false);
        return;
      }

      setActionSuccess('Outage marked as RESTORED! Power supply confirmed.');
      setShowRestoreModal(false);
      setOutage(data.data);
    } catch (err) {
      setError('Network communication failure');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelReason) {
      setError('Cancellation reason is required');
      return;
    }
    setUpdating(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/employee/outages/${id}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cancellationReason: cancelReason }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to cancel outage');
        setUpdating(false);
        setShowCancelModal(false);
        return;
      }

      setActionSuccess('Outage schedule CANCELLED.');
      setShowCancelModal(false);
      setOutage(data.data);
    } catch (err) {
      setError('Network communication failure');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs font-semibold text-slate-500">
        Loading outage control record...
      </div>
    );
  }

  if (!outage) {
    return (
      <div className="p-8 text-center text-red-600 font-bold">
        {error || 'Outage not found or access denied.'}
      </div>
    );
  }

  const isRestored = outage.status === 'RESTORED';
  const isCancelled = outage.status === 'CANCELLED';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Link
          href="/employee/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to operations dashboard
        </Link>

        <Link
          href={`/outages/${outage.id}`}
          target="_blank"
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          View Public Page &rarr;
        </Link>
      </div>

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Outage Information Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-500">
              {outage.outageNumber}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                outage.outageType === 'EMERGENCY'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {outage.outageType}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <PriorityBadge priority={outage.priority} />
            <StatusBadge status={outage.status} />
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
          {outage.title}
        </h1>
        <p className="text-xs text-slate-600 mb-4">{outage.reason}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 block">Start Window:</span>
            <span className="font-semibold text-slate-900">
              {outage.actualStartAt || outage.scheduledStartAt
                ? new Date(
                    outage.actualStartAt || outage.scheduledStartAt
                  ).toLocaleString()
                : 'N/A'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block">Current Target Restoration:</span>
            <span
              className={`font-semibold ${
                isRestored ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {outage.actualRestorationAt || outage.estimatedRestorationAt
                ? new Date(
                    outage.actualRestorationAt || outage.estimatedRestorationAt
                  ).toLocaleString()
                : 'N/A'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block">Affected Localities:</span>
            <span className="font-semibold text-slate-900">
              {outage.affectedAreas?.map((a) => a.areaName).join(', ') || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Action Panels: Status / Estimate Update or Restore */}
      {!isRestored && !isCancelled && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Status & Estimate Update Panel */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Publish Operational Status & Estimate Update
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Revise progress milestone and broadcast new estimated restoration time to residents.
            </p>

            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Updated Status Milestone
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-semibold"
                >
                  <option value="ACTIVE">ACTIVE — Crew Dispatched / Investigating</option>
                  <option value="RESTORATION_ESTIMATED">
                    RESTORATION ESTIMATED — Fault Located / Repair In Progress
                  </option>
                  <option value="SCHEDULED">SCHEDULED — Maintenance Pending Window</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Revised Estimated Restoration Target
                </label>
                <input
                  type="datetime-local"
                  value={newEstimate}
                  onChange={(e) => setNewEstimate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Public Progress Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={updateMessage}
                  onChange={(e) => setUpdateMessage(e.target.value)}
                  placeholder="e.g. Jointing kit replacement in progress. Substation team performing insulation tests..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {updating ? 'Saving Update...' : 'Broadcast Restoration Update'}
              </button>
            </form>
          </div>

          {/* Quick Terminal Actions: Mark Restored or Cancel */}
          <div className="space-y-4">
            {/* Mark Restored Card */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Mark Power Restored</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Confirm grid line re-energization and announce full supply restoration.
              </p>
              <button
                type="button"
                onClick={() => setShowRestoreModal(true)}
                className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
              >
                Mark Supply Restored &rarr;
              </button>
            </div>

            {/* Cancel Outage Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <XCircle className="w-5 h-5 text-slate-500" />
                <span>Cancel Outage Schedule</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Cancel planned shutdown or incorrect report with audit trail.
              </p>
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="w-full py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors"
              >
                Cancel Outage...
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Outage Update Chronological History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-600" />
          Update History Log ({outage.updates?.length || 0})
        </h2>

        <div className="space-y-3">
          {outage.updates?.map((u) => (
            <div
              key={u.id}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 text-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900 uppercase">
                  {u.updateType} &bull; Status: {u.newStatus}
                </span>
                <span className="text-[11px] text-slate-500">
                  {new Date(u.publishedAt).toLocaleString()}
                </span>
              </div>
              <p className="text-slate-700">{u.message}</p>
              {u.newEstimatedRestorationAt && (
                <div className="mt-1 text-[11px] font-semibold text-amber-800">
                  Target Restoration:{' '}
                  {new Date(u.newEstimatedRestorationAt).toLocaleString()}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Restore Modal */}
      {showRestoreModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Confirm Supply Restoration
            </h3>
            <p className="text-xs text-slate-600">
              This will transition the outage to <strong>RESTORED</strong> and notify affected residents that electricity is back.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Restoration Completion Message
              </label>
              <textarea
                rows={3}
                value={restoreMessage}
                onChange={(e) => setRestoreMessage(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRestoreModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleRestore}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
              >
                {updating ? 'Confirming...' : 'Confirm Restoration'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-600" />
              Cancel Outage Schedule
            </h3>
            <p className="text-xs text-slate-600">
              Please state why this outage or maintenance schedule is being cancelled.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cancellation Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Heavy rain postponed scheduled line maintenance..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleCancel}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
              >
                {updating ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

