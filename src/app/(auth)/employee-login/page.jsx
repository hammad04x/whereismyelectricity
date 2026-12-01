'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Zap,
  Shield,
  Eye,
  EyeOff,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle,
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
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Header */}
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-6 group">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:bg-blue-500 transition-colors">
            <Zap className="w-6 h-6 text-amber-300 fill-amber-300" />
          </div>
          <span className="font-extrabold text-2xl text-white tracking-tight">
            POWER<span className="text-blue-500">GRID</span>
          </span>
        </Link>

        <h2 className="text-center text-2xl font-bold tracking-tight text-white">
          Department Portal Sign In
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400">
          Authorized Electricity Department Employees & Administrators
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800/90 border border-slate-700/80 py-8 px-6 shadow-xl rounded-2xl sm:px-10">
          {errorMessage && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Identifier input */}
            <div>
              <label
                htmlFor="identifier"
                className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-1"
              >
                Email or Employee Code
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. emp.palanpur@powergrid.gov.in"
                  className="block w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-1"
              >
                Password
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-9 pr-10 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Authenticating...' : 'Sign In to Portal'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Autofill */}
          <div className="mt-8 pt-6 border-t border-slate-700/80">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 text-center">
              Quick Test Credentials:
            </span>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  fillCredentials('admin@powergrid.gov.in', 'Admin@12345')
                }
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-700/70 border border-slate-700/80 text-xs text-slate-300 flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-bold text-blue-400 block">
                    Super Administrator
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    admin@powergrid.gov.in
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Autofill &rarr;</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  fillCredentials('dept.palanpur@powergrid.gov.in', 'Dept@12345')
                }
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-700/70 border border-slate-700/80 text-xs text-slate-300 flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-bold text-amber-400 block">
                    Department Admin (Palanpur)
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    dept.palanpur@powergrid.gov.in
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Autofill &rarr;</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  fillCredentials('emp.palanpur@powergrid.gov.in', 'Emp@12345')
                }
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-700/70 border border-slate-700/80 text-xs text-slate-300 flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-bold text-emerald-400 block">
                    Field Engineer (Palanpur)
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    emp.palanpur@powergrid.gov.in
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Autofill &rarr;</span>
              </button>
            </div>
          </div>
        </div>

        {/* Back to public portal link */}
        <p className="mt-6 text-center text-xs text-slate-400">
          Looking for public area outages?{' '}
          <Link href="/" className="font-semibold text-blue-400 hover:underline">
            Return to Public Portal
          </Link>
        </p>
      </div>
    </div>
  );
}

