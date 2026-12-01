'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building,
  FileText,
  RotateCcw,
  Activity,
} from 'lucide-react';
import PortalShell from '../../components/portal/PortalShell';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-xs font-medium text-gray-500">
        Verifying administrative authority...
      </div>
    );
  }

  const menuItems = [
    {
      title: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Workforce & Access',
      icon: Users,
      subItems: [
        { title: 'Employee Accounts', path: '/admin/employees' },
        { title: 'Departments', path: '/admin/departments' },
      ],
    },
    {
      title: 'Audit & Recovery',
      icon: FileText,
      subItems: [
        { title: 'Audit Logs', path: '/admin/audit-logs' },
        { title: 'Record Recovery', path: '/admin/recovery' },
      ],
    },
  ];

  const quickLinks = [
    {
      title: 'Operations Console',
      path: '/employee/dashboard',
      icon: Activity,
      external: false,
    },
  ];

  return (
    <PortalShell
      user={user}
      onLogout={handleLogout}
      menuItems={menuItems}
      portalLabel="Admin Panel"
      roleSubtitle="Administrator"
      quickLinks={quickLinks}
    >
      {children}
    </PortalShell>
  );
}
