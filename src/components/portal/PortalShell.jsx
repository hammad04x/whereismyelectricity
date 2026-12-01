'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Zap,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Search,
  ExternalLink,
  LogOut,
  User,
  Bell,
  ArrowRight,
  CornerDownLeft,
} from 'lucide-react';

/**
 * Unified Administrative & Operations Portal Shell modeled directly on the
 * Wheyer Admin Panel layout (white sticky sidebar with sky-gradient active states,
 * vertical stepper sub-menus, sky-gradient top navbar, and crisp #fafafa canvas).
 */
export default function PortalShell({
  user,
  onLogout,
  menuItems = [],
  portalLabel = 'Operations Console',
  roleSubtitle = 'Staff User',
  quickLinks = [],
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedItem, setExpandedItem] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  // Module quick-search state (Ctrl+K)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const profileRef = useRef(null);

  const isActive = (path) => {
    if (!path) return false;
    if (path === '/admin/dashboard' || path === '/employee/dashboard') {
      return pathname === path;
    }
    if (path === '/employee/outages') {
      return pathname === '/employee/outages' || (pathname.startsWith('/employee/outages/') && !pathname.includes('new-'));
    }
    return pathname.startsWith(path);
  };

  // Auto-expand sidebar parent if child route is active
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.subItems?.some((sub) => isActive(sub.path))) {
        setExpandedItem(item.title);
      }
    });
  }, [pathname]);

  // Flatten searchable routes for top bar quick jump
  const searchableRoutes = useMemo(() => {
    const items = [];
    menuItems.forEach((item) => {
      if (item.subItems) {
        item.subItems.forEach((sub) => {
          items.push({
            title: sub.title,
            parent: item.title,
            path: sub.path,
          });
        });
      } else if (item.path) {
        items.push({
          title: item.title,
          parent: portalLabel,
          path: item.path,
        });
      }
    });
    return items;
  }, [menuItems, portalLabel]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchableRoutes.slice(0, 6);
    return searchableRoutes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.parent.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q)
    );
  }, [searchQuery, searchableRoutes]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
      searchInputRef.current?.blur();
      return;
    }
    if (e.key === 'Enter' && searchResults[selectedIndex]) {
      e.preventDefault();
      setSearchOpen(false);
      setSearchQuery('');
      router.push(searchResults[selectedIndex].path);
      return;
    }
    if (e.key === 'ArrowDown' && searchResults.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp' && searchResults.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    }
  };

  return (
    <div
      className="flex min-h-screen bg-[#F4F4F4]/60 text-gray-900"
      style={{ '--sidebar-width': '252px' }}
    >
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* White Sticky Left Sidebar matching Wheyer Admin Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[252px] bg-white transition-transform duration-300 ease-in-out transform md:translate-x-0 md:sticky md:top-0 md:h-screen shrink-0 border-r border-grey flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Logo Section */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-grey shrink-0 bg-white">
          <Link href={menuItems[0]?.path || '/'} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-sm bg-gradient-to-r from-one via-two to-three flex items-center justify-center text-white shadow-sm">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div>
              <span className="font-bold text-base text-gray-900 tracking-tight block leading-none">
                POWER<span className="text-primary">GRID</span>
              </span>
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mt-0.5 block">
                {portalLabel}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 text-gray-400 hover:text-gray-600 md:hidden"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const hasSub = Boolean(item.subItems?.length);
            const activeGroup = hasSub && item.subItems.some((sub) => isActive(sub.path));
            const isExpanded = expandedItem === item.title;

            if (hasSub) {
              return (
                <div key={item.title} className="mb-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedItem((prev) => (prev === item.title ? null : item.title))
                    }
                    className={`w-full flex items-center justify-between p-3 rounded-sm transition-all cursor-pointer relative group ${
                      activeGroup
                        ? 'bg-gradient-to-r from-one via-two to-three text-white shadow-md'
                        : isExpanded
                        ? 'bg-secondary/20 text-primary font-semibold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {activeGroup && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full" />
                    )}
                    <div className="flex items-center gap-3 min-w-0">
                      {Icon && <Icon className="w-4 h-4 shrink-0" />}
                      <span className="font-medium text-[14px] whitespace-nowrap tracking-tight truncate">
                        {item.title}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    )}
                  </button>

                  {/* Vertical Stepper Tree Submenu */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isExpanded ? 'max-h-[320px] mt-1' : 'max-h-0'
                    }`}
                  >
                    <div className="relative ml-5 mt-1 pb-1">
                      {item.subItems.map((sub, idx) => {
                        const subActive = isActive(sub.path);
                        return (
                          <Link
                            key={sub.path}
                            href={sub.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center justify-between py-2.5 pl-7 pr-3 rounded-sm text-[13px] transition-all relative group ${
                              subActive
                                ? 'text-primary font-semibold'
                                : 'text-gray-500 hover:text-primary font-medium'
                            }`}
                          >
                            {/* Vertical stepper line */}
                            <div
                              className={`absolute left-0 top-0 bottom-0 w-[2px] -ml-px ${
                                subActive ? 'bg-primary/30' : 'bg-gray-100'
                              }`}
                            >
                              {subActive && idx > 0 && (
                                <div className="absolute top-0 h-1/2 w-full bg-primary" />
                              )}
                            </div>

                            {/* Stepper circle indicator */}
                            <div
                              className={`absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[12px] h-[12px] rounded-full border-2 bg-white z-10 flex items-center justify-center ${
                                subActive
                                  ? 'border-primary shadow-[0_0_8px_rgba(0,111,199,0.4)] scale-110'
                                  : 'border-gray-300 group-hover:border-primary/50'
                              }`}
                            >
                              <div
                                className={`w-[6px] h-[6px] rounded-full ${
                                  subActive ? 'bg-primary' : 'bg-transparent group-hover:bg-primary/20'
                                }`}
                              />
                            </div>

                            <span className="truncate">{sub.title}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            const itemActive = isActive(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between p-3 rounded-sm transition-all relative group ${
                  itemActive
                    ? 'bg-gradient-to-r from-one via-two to-three text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {itemActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full" />
                )}
                <div className="flex items-center gap-3 min-w-0">
                  {Icon && <Icon className="w-4 h-4 shrink-0" />}
                  <span className="font-medium text-[14px] whitespace-nowrap tracking-tight truncate">
                    {item.title}
                  </span>
                </div>
                {item.badge && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      itemActive
                        ? 'bg-white text-primary'
                        : 'bg-red-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {quickLinks.length > 0 && (
            <div className="pt-4 mt-4 border-t border-gray-100 space-y-1">
              <span className="px-3 text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Shortcuts
              </span>
              {quickLinks.map((ql) => {
                const QIcon = ql.icon;
                return (
                  <Link
                    key={ql.path}
                    href={ql.path}
                    target={ql.external ? '_blank' : undefined}
                    className="flex items-center justify-between px-3 py-2 rounded-sm text-xs font-medium text-gray-600 hover:text-primary hover:bg-gray-50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {QIcon && <QIcon className="w-3.5 h-3.5 shrink-0" />}
                      <span className="truncate">{ql.title}</span>
                    </span>
                    {ql.external && <ExternalLink className="w-3 h-3 text-gray-400 shrink-0" />}
                  </Link>
                );
              })}
            </div>
          )}
        </nav>

        {/* Bottom Division Info & Sign Out */}
        <div className="p-3 border-t border-grey bg-gray-50/50 space-y-2 shrink-0">
          {user?.department?.name && (
            <div className="px-2.5 py-1.5 rounded-sm bg-white border border-gray-100">
              <span className="text-[10px] uppercase font-semibold text-gray-400 block">
                Jurisdiction
              </span>
              <span className="text-xs font-medium text-gray-700 block truncate">
                {user.department.name}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-sm text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 w-full md:w-[calc(100%-var(--sidebar-width))] min-h-screen flex flex-col min-w-0 max-w-full overflow-x-hidden">
        {/* Sky-Gradient Sticky Top Navbar matching Wheyer Admin Panel */}
        <header className="sticky top-0 z-30 border-b border-white/20 px-3 sm:px-6 h-16 flex items-center justify-between bg-gradient-to-r from-one via-two to-three shadow-md w-full">
          {/* Left: Mobile Sidebar Toggle + Quick Search */}
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 mr-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 sm:p-2 -ml-1 text-white hover:bg-white/20 rounded-sm transition-all md:hidden shrink-0"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div ref={searchContainerRef} className="relative flex-1 max-w-sm">
              <div className="flex items-center bg-white/25 hover:bg-white/30 focus-within:bg-white rounded-sm px-3 h-9 transition-all border border-white/30 focus-within:border-white focus-within:shadow-md group">
                <Search className="w-4 h-4 text-white group-focus-within:text-gray-400 shrink-0 mr-2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Jump to module... (Ctrl+K)"
                  className="w-full bg-transparent text-xs text-white placeholder:text-white/80 focus:text-gray-900 focus:placeholder:text-gray-400 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-white/80 group-focus-within:text-gray-400 hover:text-gray-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchOpen && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-sm shadow-xl border border-gray-200 py-1.5 z-50 max-h-72 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-100">
                    Portal Navigation
                  </div>
                  {searchResults.map((res, idx) => (
                    <button
                      key={res.path}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        router.push(res.path);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                        idx === selectedIndex
                          ? 'bg-grid-50 text-primary font-semibold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div>
                        <span className="block">{res.title}</span>
                        <span className="text-[10px] text-gray-400">{res.parent}</span>
                      </div>
                      <CornerDownLeft className="w-3 h-3 text-gray-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Public View + User Profile Pill */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1 border-r border-white/25 pr-3">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium text-white hover:bg-white/20 transition-colors"
                title="Open Public Portal"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Public Site</span>
              </Link>
              <Link
                href="/map"
                target="_blank"
                className="p-2 text-white hover:bg-white/20 rounded-full transition-colors relative"
                title="Live Outage Map"
              >
                <Bell className="w-4 h-4" />
              </Link>
            </div>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1 cursor-pointer group focus:outline-none"
              >
                <div className="w-9 h-9 rounded-full bg-white/30 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105">
                  <User className="w-4 h-4" />
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-[13px] font-semibold text-white line-clamp-1 max-w-[140px]">
                    {user?.fullName || 'Staff User'}
                  </p>
                  <p className="text-[11px] text-white/85 font-normal">
                    {roleSubtitle}
                  </p>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-white/80 transition-transform duration-200 ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-sm shadow-xl border border-gray-200 py-1.5 z-50 text-xs">
                  <div className="px-3.5 py-2.5 border-b border-gray-100">
                    <p className="font-semibold text-gray-900 truncate">{user?.fullName}</p>
                    <p className="text-[11px] text-gray-500 font-mono truncate mt-0.5">
                      {user?.email}
                    </p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded-sm bg-grid-50 text-primary border border-grid-200 text-[10px] font-semibold">
                      {user?.role} • {user?.employeeCode}
                    </span>
                  </div>
                  <Link
                    href="/"
                    target="_blank"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2 text-gray-700 hover:bg-gray-50 hover:text-primary"
                  >
                    <span>Open Public Website</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                  </Link>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-red-600 hover:bg-red-50 font-medium text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-3 sm:p-5 w-full max-w-full min-w-0 flex-1">
          <div className="min-h-[calc(100vh-110px)] w-full max-w-full min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

