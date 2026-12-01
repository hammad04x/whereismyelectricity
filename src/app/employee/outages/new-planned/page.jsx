'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Clock,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Building,
  Zap,
} from 'lucide-react';

export default function NewPlannedOutagePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [areas, setAreas] = useState([]);
  const [feeders, setFeeders] = useState([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reason, setReason] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [feederId, setFeederId] = useState('');
  const [selectedAreaIds, setSelectedAreaIds] = useState([]);
  const [scheduledStartAt, setScheduledStartAt] = useState('');
  const [scheduledEndAt, setScheduledEndAt] = useState('');
  const [publicMessage, setPublicMessage] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);

  useEffect(() => {
    // Load session user, areas, and feeders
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

  const selectAllAreas = () => {
    setSelectedAreaIds(areas.map((a) => a.id));
  };

  const deselectAllAreas = () => {
    setSelectedAreaIds([]);
  };

  const handleValidateAndOpenPreview = (e) => {
    e.preventDefault();
    setError('');

    if (!title || title.length < 5) {
      setError('Title must be at least 5 characters');
      return;
    }
    if (!reason) {
      setError('Reason for shutdown is required');
      return;
    }
    if (selectedAreaIds.length === 0) {
      setError('Please select at least one affected geographical area');
      return;
    }
    if (!scheduledStartAt || !scheduledEndAt) {
      setError('Scheduled start and end times are required');
      return;
    }
    if (new Date(scheduledEndAt) <= new Date(scheduledStartAt)) {
      setError('Scheduled end time must be after scheduled start time');
      return;
    }

    setShowPreviewModal(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const payload = {
        title,
        description,
        reason,
        priority,
        departmentId: user.departmentId,
        feederId: feederId || null,
        affectedAreaIds: selectedAreaIds,
        scheduledStartAt: new Date(scheduledStartAt).toISOString(),
        scheduledEndAt: new Date(scheduledEndAt).toISOString(),
        estimatedRestorationAt: new Date(scheduledEndAt).toISOString(),
        publicMessage: publicMessage || `Scheduled maintenance from ${scheduledStartAt} to ${scheduledEndAt}.`,
        publishImmediately,
      };

      const res = await fetch('/api/v1/employee/outages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, outageType: 'PLANNED' }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Failed to create planned outage');
        setLoading(false);
        setShowPreviewModal(false);
        return;
      }

      router.push(`/employee/outages/${data.data.id}`);
    } catch (err) {
      setError('Network communication failure. Please try again.');
      setLoading(false);
      setShowPreviewModal(false);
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

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Schedule Planned Electricity Shutdown
              </h1>
              <p className="text-xs text-slate-500">
                Author and broadcast scheduled grid maintenance and line isolation to residents.
              </p>
            </div>
          </div>

          <span className="text-xs font-bold px-2.5 py-1 rounded bg-blue-100 text-blue-800">
            PLANNED WORKFLOW
          </span>
        </div>

        {error && (
          <div className="m-6 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleValidateAndOpenPreview} className="p-6 space-y-8">
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              1. Basic Information
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Outage Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Annual 11kV Substation Preventive Maintenance"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Shutdown <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Transformer bushing replacement & line clearance"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Priority Classification
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="LOW">LOW — Routine Minor Maintenance</option>
                  <option value="MEDIUM">MEDIUM — Standard Line Isolation</option>
                  <option value="HIGH">HIGH — Major Substation Overhaul</option>
                  <option value="CRITICAL">CRITICAL — Critical Grid Upgrade</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Scope & Engineering Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed information regarding feeder isolation, safety clearances, and secondary distribution impacts..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Section 2: Geographical Scope & Affected Areas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Geographical Coverage & Affected Localities
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={selectAllAreas}
                  className="text-blue-600 hover:underline font-semibold"
                >
                  Select All
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={deselectAllAreas}
                  className="text-slate-500 hover:underline"
                >
                  Clear Selection
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Feeder Network (Optional)
              </label>
              <select
                value={feederId}
                onChange={(e) => setFeederId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
              >
                <option value="">-- No specific feeder / Multi-feeder --</option>
                {feeders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.feederCode}) - {f.department?.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Multi-Area Checkbox Grid */}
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
                          ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleArea(area.id)}
                        className="rounded text-blue-600 focus:ring-blue-500"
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

          {/* Section 3: Schedule Windows */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              3. Scheduled Maintenance Timing
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Scheduled Start Window <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledStartAt}
                  onChange={(e) => setScheduledStartAt(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expected Supply Restoration Target <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledEndAt}
                  onChange={(e) => setScheduledEndAt(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Public Announcement Message */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
              4. Public Broadcast Message
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Announcement Notice to Residents
              </label>
              <textarea
                rows={2}
                value={publicMessage}
                onChange={(e) => setPublicMessage(e.target.value)}
                placeholder="Electricity will be temporarily isolated between the specified hours for grid overhaul. Please take necessary precautions..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="publishImmediately"
                type="checkbox"
                checked={publishImmediately}
                onChange={(e) => setPublishImmediately(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <label
                htmlFor="publishImmediately"
                className="text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Publish immediately to resident portals upon saving (Uncheck to save as Draft)
              </label>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link
              href="/employee/dashboard"
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Review & Publish Schedule &rarr;
            </button>
          </div>
        </form>
      </div>

      {/* Review Modal Dialog */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
              <Calendar className="w-4 h-4" />
              <span>Confirm Scheduled Maintenance Publication</span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
              <div>
                <span className="text-slate-500 block">Title:</span>
                <span className="font-bold text-slate-900">{title}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Reason:</span>
                <span className="text-slate-800">{reason}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                <div>
                  <span className="text-slate-500 block">Start:</span>
                  <span className="font-semibold text-slate-900">
                    {new Date(scheduledStartAt).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Target Restoration:</span>
                  <span className="font-semibold text-amber-700">
                    {new Date(scheduledEndAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-500 block">
                  Affected Localities ({selectedAreaIds.length}):
                </span>
                <span className="text-slate-700">
                  {areas
                    .filter((a) => selectedAreaIds.includes(a.id))
                    .map((a) => a.name)
                    .join(', ')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back to Edit
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
              >
                {loading ? 'Publishing...' : 'Confirm & Publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

