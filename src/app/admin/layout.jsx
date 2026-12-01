'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Shield,
  LayoutDashboard,
  Users,
  Building,
  FileText,
  RotateCcw,
  LogOut,
  ExternalLink,
  Zap,
  Menu,
  X,
  Radio,
} from 'lucide-react';

export default function AdminLayout({ children }) {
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
        const u = data.data.user;
        if (u.role !== 'SUPER_ADMIN') {
          router.push('/employee/dashboard');
          return;
        }
        setUser(u);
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
        Verifying administrative authority...
      </div>
    );
  }

  const adminNav = [
    { name: 'System Analytics', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Employee Accounts', href: '/admin/employees', icon: Users },
    { name: 'Departments', href: '/admin/departments', icon: Building },
    { name: 'Immutable Audit Trail', href: '/admin/audit-logs', icon: FileText },
    { name: 'Zero-Deletion Recovery', href: '/admin/recovery', icon: RotateCcw },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Bar */}
      <div className="md:hidden bg-slate-950 text-white p-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-amber-400" />
          <span className="font-bold text-sm">SUPER ADMIN CONSOLE</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 rounded text-slate-300 hover:text-white"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-slate-950 text-slate-300 shrink-0 border-r border-slate-800 flex flex-col justify-between`}
      >
        <div>
          {/* Header */}
          <div className="p-6 border-b border-slate-800 hidden md:flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white tracking-tight block">
                ADMIN CONSOLE
              </span>
              <span className="text-[10px] text-amber-400 uppercase font-mono font-bold tracking-wider">
                SUPER_ADMIN JURISDICTION
              </span>
            </div>
          </div>

          {/* Admin User Card */}
          <div className="p-4 mx-4 my-4 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-xs font-bold text-white block truncate">
              {user?.fullName}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block">
              {user?.email}
            </span>
            <div className="mt-2">
              <span className="inline-block px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold text-[10px] uppercase">
                Full System Authority
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}

            <div className="pt-4 border-t border-slate-800 mt-4">
              <Link
                href="/employee/dashboard"
                className="flex items-center gap-2 px-3.5 py-2 text-xs text-blue-400 hover:text-blue-300 font-medium"
              >
                <Zap className="w-3.5 h-3.5" />
                Operations Dashboard &rarr;
              </Link>
            </div>
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public Outage Portal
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

      {/* Main Admin Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

