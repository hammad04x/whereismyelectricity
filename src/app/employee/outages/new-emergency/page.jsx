'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  MapPin,
  Clock,
  Zap,
  Radio,
  AlertCircle,
} from 'lucide-react';

export default function NewEmergencyOutagePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [areas, setAreas] = useState([]);
  const [feeders, setFeeders] = useState([]);

  // Form Fields
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [feederId, setFeederId] = useState('');
  const [selectedAreaIds, setSelectedAreaIds] = useState([]);
  const [actualStartAt, setActualStartAt] = useState(
    new Date(Date.now() - 15 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [estimatedRestorationAt, setEstimatedRestorationAt] = useState(
    new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [publicMessage, setPublicMessage] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/v1/auth/me').then((r) => r.json()),
      fetch('/api/v1/areas').then((r) => r.json()),
      fetch('/api/v1/admin/feeders').then((r) => r.json()),
    ])
      .then(([userData, areasData, feedersData]) => {
        if (!userData.success) {
          router.push('/employee-login');
          return;
        }
        setUser(userData.data.user);
        if (areasData.success) setAreas(areasData.data || []);
        if (feedersData.success) setFeeders(feedersData.data || []);
      })
      .catch((err) => console.error(err));
  }, [router]);

  const toggleArea = (areaId) => {
    setSelectedAreaIds((prev) =>
      prev.includes(areaId) ? prev.filter((id) => id !== areaId) : [...prev, areaId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title || title.length < 5) {
      setError('Title must be at least 5 characters');
      return;
    }
    if (!reason) {
      setError('Emergency breakdown reason is required');
      return;
    }
    if (selectedAreaIds.length === 0) {
      setError('Please select at least one affected geographical area');
      return;
    }
    if (!actualStartAt || !estimatedRestorationAt) {
      setError('Both actual start and estimated restoration times are required');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title,
        reason,
        description,
        priority,
        departmentId: user.departmentId,
        feederId: feederId || null,
        affectedAreaIds: selectedAreaIds,
        actualStartAt: new Date(actualStartAt).toISOString(),
        estimatedRestorationAt: new Date(estimatedRestorationAt).toISOString(),
        publicMessage:
          publicMessage ||
          `Emergency outage confirmed. Emergency line breakdown crew deployed. Estimated restoration by ${new Date(
            estimatedRestorationAt
          ).toLocaleTimeString()}.`,
        outageType: 'EMERGENCY',
      };

      const res = await fetch('/api/v1/employee/outages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Failed to publish emergency outage');
        setLoading(false);
        return;
      }

      router.push(`/employee/outages/${data.data.id}`);
    } catch (err) {
      setError('Network communication failure. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/employee/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to operations dashboard
        </Link>
      </div>

      <div className="bg-white rounded-2xl border-2 border-red-200 shadow-sm overflow-hidden">
        {/* Header Banner */}
        <div className="p-6 bg-red-50/70 border-b border-red-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-sm">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-red-950">
                Announce Emergency Electricity Outage
              </h1>
              <p className="text-xs text-red-700">
                Publish immediate unscheduled tripping, cable fault, or equipment breakdown to resident portal.
              </p>
            </div>
          </div>

          <span className="text-xs font-bold px-2.5 py-1 rounded bg-red-600 text-white animate-pulse">
            EMERGENCY WORKFLOW
          </span>
        </div>

        {error && (
          <div className="m-6 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Section 1: Emergency Incident Details */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              1. Breakdown Incident Details
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Incident Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 11kV Feeder Tripping near Market Yard Substation"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cause / Emergency Reason <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Underground cable fault / High tension conductor break"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
                >
                  <option value="HIGH">HIGH — Unscheduled Feeder Tripping</option>
                  <option value="CRITICAL">CRITICAL — Severe Grid Breakdown</option>
                  <option value="MEDIUM">MEDIUM — Minor Local Interruption</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Technical Incident Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details of line tripping, substations affected, crew dispatch status..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Section 2: Affected Geographical Localities */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              2. Affected Feeder & Coverage Areas
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associated Feeder Line
              </label>
              <select
                value={feederId}
                onChange={(e) => setFeederId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
              >
                <option value="">-- General feeder / Unknown --</option>
                {feeders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.feederCode}) - {f.department?.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Select Affected Localities ({selectedAreaIds.length} selected){' '}
                <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto p-3 bg-slate-50 rounded-xl border border-slate-200">
                {areas.map((area) => {
                  const isChecked = selectedAreaIds.includes(area.id);
                  return (
                    <label
                      key={area.id}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-red-50 border-red-300 text-red-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleArea(area.id)}
                        className="rounded text-red-600 focus:ring-red-500"
                      />
                      <span className="truncate">
                        {area.name} ({area.city?.name || area.village?.name || 'Area'})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 3: Incident Start & Estimated Restoration */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              3. Timing & Indicative Restoration Target
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Actual Outage Start Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={actualStartAt}
                  onChange={(e) => setActualStartAt(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Estimated Restoration Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={estimatedRestorationAt}
                  onChange={(e) => setEstimatedRestorationAt(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Public Alert Message */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              4. Immediate Public Bulletin
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notice Displayed to Residents
              </label>
              <textarea
                rows={2}
                value={publicMessage}
                onChange={(e) => setPublicMessage(e.target.value)}
                placeholder="Emergency repair crew dispatched. Power supply is being routed through alternate tie-lines where possible..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link
              href="/employee/dashboard"
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-colors disabled:opacity-50"
            >
              {loading ? 'Broadcasting...' : 'Publish Emergency Outage Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

