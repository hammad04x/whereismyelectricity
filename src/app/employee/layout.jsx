'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Zap,
  Shield,
} from 'lucide-react';
import PortalShell from '../../components/portal/PortalShell';

export default function EmployeeLayout({ children }) {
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
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-xs font-medium text-gray-500">
        Loading operational session...
      </div>
    );
  }

  const menuItems = [
    {
      title: 'Dashboard',
      path: '/employee/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Outage Operations',
      icon: Zap,
      subItems: [
        { title: 'All Outage Records', path: '/employee/outages' },
        { title: 'Report Emergency', path: '/employee/outages/new-emergency' },
        { title: 'Schedule Shutdown', path: '/employee/outages/new-planned' },
      ],
    },
  ];

  const quickLinks =
    user?.role === 'SUPER_ADMIN'
      ? [
          {
            title: 'Super Admin Panel',
            path: '/admin/dashboard',
            icon: Shield,
            external: false,
          },
        ]
      : [];

  const roleLabel =
    user?.role === 'SUPER_ADMIN'
      ? 'Administrator'
      : user?.role === 'DEPARTMENT_ADMIN'
      ? 'Division Admin'
      : 'Field Engineer';

  return (
    <PortalShell
      user={user}
      onLogout={handleLogout}
      menuItems={menuItems}
      portalLabel="Operations"
      roleSubtitle={roleLabel}
      quickLinks={quickLinks}
    >
      {children}
    </PortalShell>
  );
}
