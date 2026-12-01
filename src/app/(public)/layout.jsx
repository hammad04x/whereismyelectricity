import React from 'react';
import PublicNavbar from '../../components/public/PublicNavbar';
import PublicFooter from '../../components/public/PublicFooter';
import { LocationProvider } from '../../components/location/LocationContext';
import LocationOnboardingModal from '../../components/location/LocationOnboardingModal';
import ManualLocationModal from '../../components/location/ManualLocationModal';

export default function PublicLayout({ children }) {
  return (
    <LocationProvider>
      <div className="min-h-screen flex flex-col bg-[#fafafa]">
        <PublicNavbar />
        <main className="flex-1">{children}</main>
        <PublicFooter />
        <LocationOnboardingModal />
        <ManualLocationModal />
      </div>
    </LocationProvider>
  );
}
