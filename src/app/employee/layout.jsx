'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Zap,
  LayoutDashboard,
  Calendar,
  AlertTriangle,
  ListFilter,
  LogOut,
  User,
  Shield,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';

export default function EmployeeLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/v1/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthenticated');
        return res.json();
      })
      .then((data) => {
        setUser(data.data.user);
        setLoading(false);
      })
      .catch(() => {
        router.push('/employee-login');
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/v1/auth/logout', { method: 'POST' });
    router.push('/employee-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-500">
        Loading employee portal session...
      </div>
    );
  }

  const navItems = [
    {
      name: 'Overview Dashboard',
      href: '/employee/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Report Emergency Outage',
      href: '/employee/outages/new-emergency',
      icon: AlertTriangle,
      badge: 'Emergency',
    },
    {
      name: 'Schedule Planned Shutdown',
      href: '/employee/outages/new-planned',
      icon: Calendar,
    },
    {
      name: 'All Outage Records',
      href: '/employee/outages',
      icon: ListFilter,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-navy-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
          <span className="font-bold text-sm tracking-tight">POWERGRID PORTAL</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 rounded text-slate-300 hover:text-white"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-navy-900 text-slate-300 shrink-0 border-r border-slate-800 flex flex-col justify-between`}
      >
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-slate-800 hidden md:flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
            </div>
            <div>
              <span className="font-extrabold text-base text-white tracking-tight block">
                POWER<span className="text-blue-400">GRID</span>
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Operations Console
              </span>
            </div>
          </div>

          {/* User profile card in sidebar */}
          <div className="p-4 mx-4 my-4 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <span className="text-xs font-bold text-white block truncate">
                  {user?.fullName}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">
                  {user?.department?.name || 'Distribution Dept'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]">
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold uppercase">
                {user?.role}
              </span>
              <span className="text-slate-400 font-mono">
                {user?.employeeCode}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {user?.role === 'SUPER_ADMIN' && (
              <Link
                href="/admin/dashboard"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-amber-300 hover:bg-slate-800 transition-colors"
              >
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Super Admin Console &rarr;</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom links */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              Public Website
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

