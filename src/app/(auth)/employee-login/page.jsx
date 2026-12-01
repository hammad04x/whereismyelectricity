'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Zap,
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';

export default function EmployeeLoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || 'Invalid credentials. Please try again.');
        setLoading(false);
        return;
      }

      const role = data.data?.user?.role;
      router.refresh();
      if (role === 'SUPER_ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push('/employee/dashboard');
      }
    } catch (err) {
      setErrorMessage('Network connection error. Please try again.');
      setLoading(false);
    }
  };

  const fillCredentials = (id, pass) => {
    setIdentifier(id);
    setPassword(pass);
    setErrorMessage('');
  };

  return (
    <main className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center relative overflow-hidden px-4 py-10">
      {/* Subtle Background Decorative Accents matching Wheyer Login */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/30 rounded-full blur-[120px] pointer-events-none" />

      {/* Centered Clean White Login Card */}
      <div className="relative w-full max-w-[460px] bg-white border border-neutral-100 rounded-sm shadow-[0_8px_40px_-12px_rgba(0,0,0,0.08)] p-8 md:p-11 z-10">
        {/* Brand & Heading */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-5 group">
            <div className="w-9 h-9 rounded-sm bg-gradient-to-r from-one via-two to-three flex items-center justify-center text-white shadow-xs">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <span className="font-bold text-xl text-gray-900 tracking-tight">
              POWER<span className="text-primary">GRID</span>
            </span>
          </Link>

          <h1 className="text-[28px] font-semibold text-neutral-900 tracking-tight leading-tight">
            Staff Portal Login
          </h1>
          <p className="text-sm text-neutral-500 font-light mt-1">
            Sign in to access your administrative or operations dashboard
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3 rounded-sm bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Identifier */}
          <div>
            <label
              htmlFor="identifier"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Email or Employee Code <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Mail size={16} className="text-gray-400 absolute left-3 pointer-events-none" />
              <input
                id="identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. emp.palanpur@powergrid.gov.in"
                className="w-full border border-gray-300 rounded-xs pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-white placeholder:text-gray-400 outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock size={16} className="text-gray-400 absolute left-3 pointer-events-none" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full border border-gray-300 rounded-xs pl-9 pr-10 py-2.5 text-sm text-gray-900 bg-white placeholder:text-gray-400 outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Primary Gradient Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-sm brand-btn-primary text-sm font-medium shadow-md shadow-teal-100 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Quick Test Credentials */}
        <div className="mt-7 pt-5 border-t border-gray-100">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2.5 text-center">
            Quick Test Credentials
          </span>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() =>
                fillCredentials('admin@powergrid.gov.in', 'Admin@12345')
              }
              className="w-full text-left px-3 py-2 rounded-xs bg-gray-50 hover:bg-grid-50 border border-gray-200/80 hover:border-grid-300 text-xs flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-semibold text-gray-800 block">
                  Super Administrator
                </span>
                <span className="text-[11px] text-gray-500 font-mono">
                  admin@powergrid.gov.in
                </span>
              </div>
              <span className="text-[11px] font-medium text-primary">Autofill &rarr;</span>
            </button>

            <button
              type="button"
              onClick={() =>
                fillCredentials('dept.palanpur@powergrid.gov.in', 'Dept@12345')
              }
              className="w-full text-left px-3 py-2 rounded-xs bg-gray-50 hover:bg-grid-50 border border-gray-200/80 hover:border-grid-300 text-xs flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-semibold text-gray-800 block">
                  Department Admin (Palanpur)
                </span>
                <span className="text-[11px] text-gray-500 font-mono">
                  dept.palanpur@powergrid.gov.in
                </span>
              </div>
              <span className="text-[11px] font-medium text-primary">Autofill &rarr;</span>
            </button>

            <button
              type="button"
              onClick={() =>
                fillCredentials('emp.palanpur@powergrid.gov.in', 'Emp@12345')
              }
              className="w-full text-left px-3 py-2 rounded-xs bg-gray-50 hover:bg-grid-50 border border-gray-200/80 hover:border-grid-300 text-xs flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-semibold text-gray-800 block">
                  Field Engineer (Palanpur)
                </span>
                <span className="text-[11px] text-gray-500 font-mono">
                  emp.palanpur@powergrid.gov.in
                </span>
              </div>
              <span className="text-[11px] font-medium text-primary">Autofill &rarr;</span>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Outage Portal
          </Link>
        </div>
      </div>
    </main>
  );
}
