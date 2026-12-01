import React from 'react';
import { getMapLocations } from '../../../repositories/geography.repository';
import OutageMapContainer from '../../../components/maps/OutageMapContainer';
import { Map, Info } from 'lucide-react';

export const revalidate = 0;

export const metadata = {
  title: 'Banaskantha Interactive Outage Map | PowerGrid',
  description:
    'Live geographical map of electricity disruptions, planned feeder maintenance, and grid status across the 10 official talukas of Banaskantha District, Gujarat.',
};

export default async function MapPage() {
  const locations = await getMapLocations();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Banaskantha Electricity Outage & Grid Map
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Real-time geographical status of power supply disruptions, scheduled maintenance, and restored lines across all 10 talukas.
        </p>
      </div>

      {/* Connected Map & List Experience */}
      <OutageMapContainer initialLocations={locations} />
    </div>
  );
}

