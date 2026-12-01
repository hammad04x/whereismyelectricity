'use client';

import React from 'react';
import { useLocation } from './LocationContext';
import { MapPin, X, Loader2 } from 'lucide-react';

export default function LocationOnboardingModal() {
  const {
    onboardingOpen,
    closeOnboarding,
    handleOption1ThisTime,
    handleOption2Remember,
    handleOption3Manual,
    isLoading,
  } = useLocation();

  if (!onboardingOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeOnboarding();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="relative w-full max-w-sm bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-800 p-5 space-y-4">
        {/* Top Header with Domain and Close */}
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-medium truncate">powergrid.gujarat.gov.in</span>
          <button
            onClick={closeOnboarding}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Title Prompt matching browser native style */}
        <div className="flex items-center gap-2.5 pt-1 pb-1">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Know your location
            </h3>
            <p className="text-[11px] text-slate-400">
              To show power outages in your area
            </p>
          </div>
        </div>

        {/* Action Buttons matching Image 3 */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleOption2Remember(true)}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : null}
            <span>Allow while visiting the site</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleOption1ThisTime}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <span>Allow this time</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleOption3Manual}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700/60 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <span>Choose village or city manually</span>
          </button>

          <button
            type="button"
            onClick={closeOnboarding}
            className="w-full pt-1 pb-0.5 text-center text-[11px] font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            Never allow
          </button>
        </div>
      </div>
    </div>
  );
}
