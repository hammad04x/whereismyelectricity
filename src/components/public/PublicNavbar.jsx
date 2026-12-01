'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Zap } from 'lucide-react';
import LocationHeaderControl from '../location/LocationHeaderControl';

export default function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Outage Map', href: '/map' },
    { name: 'Current Outages', href: '/outages' },
    { name: 'Planned Shutdowns', href: '/planned-shutdowns' },
    { name: 'Find Your Area', href: '/areas' },
    { name: 'About', href: '/about' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200/80 shadow-[0px_1px_1px_0px_#00000010]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[65px] gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-sm bg-gradient-to-r from-one via-two to-three flex items-center justify-center text-white shadow-xs">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-bold text-lg text-gray-900 tracking-tight">
                POWER<span className="text-primary">GRID</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-xs border border-gray-200">
                DISCOM
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links - Single Line */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-sm text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-primary bg-teal-50 font-semibold'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Medium Screens */}
          <nav className="hidden md:flex xl:hidden items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-2.5 py-1.5 rounded-sm text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-primary bg-teal-50 font-semibold'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-2 shrink-0 whitespace-nowrap">
            <LocationHeaderControl />
            <Link
              href="/employee-login"
              className="px-3.5 py-1.5 rounded-sm text-xs font-medium brand-btn-primary shadow-xs whitespace-nowrap"
            >
              Staff Portal
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <LocationHeaderControl />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="p-2 rounded-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-primary bg-teal-50 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-gray-100 mt-2">
            <Link
              href="/employee-login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center px-4 py-2 rounded-sm text-xs font-medium brand-btn-primary"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
