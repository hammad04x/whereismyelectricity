'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { RotateCcw, Layers } from 'lucide-react';
import boundaryData from '../../data/banaskantha-boundary-clean.json';

export default function InteractiveMap({
  locations = [],
  selectedLocation = null,
  onSelectLocation = () => {},
  center = [24.1722, 72.4346],
  zoom = 10,
  className = '',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const boundaryLayerRef = useRef(null);
  const markersRef = useRef({});
  const [mapMode, setMapMode] = useState('satellite');

  const SATELLITE_URL =
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  const STREET_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const handleToggleLayer = (mode) => {
    setMapMode(mode);
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    mapInstanceRef.current.removeLayer(tileLayerRef.current);
    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default || leafletModule;
      if (!mapInstanceRef.current) return;
      tileLayerRef.current = L.tileLayer(
        mode === 'satellite' ? SATELLITE_URL : STREET_URL,
        {
          attribution:
            mode === 'satellite'
              ? '&copy; Esri, Maxar | Banaskantha PowerGrid'
              : '&copy; OpenStreetMap contributors | Banaskantha PowerGrid',
          maxZoom: 18,
        }
      ).addTo(mapInstanceRef.current);
      if (boundaryLayerRef.current) boundaryLayerRef.current.bringToFront();
    });
  };

  // Reset to default Banaskantha District center
  const handleResetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(center, zoom, { duration: 1 });
      mapInstanceRef.current.closePopup();
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let L;
    let isCancelled = false;
    let resizeObserver = null;

    async function initMap() {
      try {
        const leafletModule = await import('leaflet');
        L = leafletModule.default || leafletModule;

        if (isCancelled || !mapContainerRef.current) {
          return;
        }

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        // Initialize map instance
        const map = L.map(mapContainerRef.current, {
          center: center,
          zoom: zoom,
          zoomControl: true,
          scrollWheelZoom: true,
        });

        mapInstanceRef.current = map;

      // Add Tile Layer (Default to Satellite matching Image 2)
      tileLayerRef.current = L.tileLayer(SATELLITE_URL, {
        attribution: '&copy; Esri, Maxar | Banaskantha PowerGrid',
        maxZoom: 18,
      }).addTo(map);

      // Add Banaskantha District Boundary Polygon (Glowing Cyan Outline)
      boundaryLayerRef.current = L.geoJSON(boundaryData, {
        style: {
          color: '#00e5ff',
          weight: 3.5,
          opacity: 0.95,
          fillColor: '#0ea5e9',
          fillOpacity: 0.16,
        },
      }).addTo(map);

      // Force recalculation of container size after mounting
      setTimeout(() => {
        if (!isCancelled && mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 200);

      setTimeout(() => {
        if (!isCancelled && mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 600);

      // Handle dynamic resizing of container
      if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          if (!isCancelled && mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        });
        resizeObserver.observe(mapContainerRef.current);
      }

      // Create custom SVG markers
      const createCustomIcon = (status) => {
        let pinColor = '#3b82f6'; // Default normal (blue)
        let ringHtml = '';

        if (status === 'ACTIVE_OUTAGE') {
          pinColor = '#ef4444'; // Red
          ringHtml = '<span class="absolute -top-1 -left-1 w-8 h-8 rounded-full bg-red-500/40 animate-ping pointer-events-none"></span>';
        } else if (status === 'PLANNED_MAINTENANCE') {
          pinColor = '#f59e0b'; // Amber
        } else if (status === 'RESTORED') {
          pinColor = '#10b981'; // Green
        }

        const iconHtml = `
          <div class="relative flex items-center justify-center w-6 h-6 cursor-pointer">
            ${ringHtml}
            <div style="background-color: ${pinColor};" class="w-6 h-6 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-[10px] font-bold">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-3.5 h-3.5">
                <path fill-rule="evenodd" d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        `;

        return L.divIcon({
          html: iconHtml,
          className: 'custom-leaflet-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          popupAnchor: [0, -12],
        });
      };

      // Populate markers
      markersRef.current = {};

      locations.forEach((loc) => {
        if (!loc.latitude || !loc.longitude) return;

        const icon = createCustomIcon(loc.status);
        const marker = L.marker([loc.latitude, loc.longitude], { icon }).addTo(map);

        let statusBadge = '<span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">Grid Normal</span>';
        if (loc.status === 'ACTIVE_OUTAGE') {
          statusBadge = '<span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-300">Active Outage</span>';
        } else if (loc.status === 'PLANNED_MAINTENANCE') {
          statusBadge = '<span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">Planned Maintenance</span>';
        } else if (loc.status === 'RESTORED') {
          statusBadge = '<span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Recently Restored</span>';
        }

        let outageInfoHtml = '';
        if (loc.activeOutages && loc.activeOutages.length > 0) {
          const o = loc.activeOutages[0];
          const estTime = o.estimatedRestorationAt
            ? new Date(o.estimatedRestorationAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            : null;
          outageInfoHtml = `
            <div class="mt-2 pt-2 border-t border-slate-200">
              <p class="text-xs font-semibold text-rose-600 line-clamp-1">${o.title}</p>
              ${estTime ? `<p class="text-[11px] text-slate-600 mt-0.5">Est. Restoration: <strong class="text-slate-800">${estTime}</strong></p>` : ''}
            </div>
          `;
        } else if (loc.plannedOutages && loc.plannedOutages.length > 0) {
          const p = loc.plannedOutages[0];
          const startTime = p.scheduledStartAt
            ? new Date(p.scheduledStartAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : null;
          outageInfoHtml = `
            <div class="mt-2 pt-2 border-t border-slate-200">
              <p class="text-xs font-semibold text-amber-700 line-clamp-1">${p.title}</p>
              ${startTime ? `<p class="text-[11px] text-slate-600 mt-0.5">Scheduled: <strong class="text-slate-800">${startTime}</strong></p>` : ''}
            </div>
          `;
        }

        const popupContent = `
          <div class="p-1 min-w-[200px] max-w-[260px] font-sans">
            <div class="flex items-center justify-between gap-1 mb-1">
              <span class="text-[10px] uppercase font-bold tracking-wider text-slate-500">${loc.taluka} Taluka</span>
              ${statusBadge}
            </div>
            <h4 class="font-bold text-sm text-slate-900 leading-tight">${loc.name}</h4>
            <p class="text-[11px] text-slate-500 mt-0.5">${loc.type} • Banaskantha ${loc.postalCode ? `• PIN ${loc.postalCode}` : ''}</p>
            ${outageInfoHtml}
            <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
              <a href="/areas/${loc.id}" class="text-xs font-bold text-blue-600 hover:text-blue-800 underline">
                View Locality Details &rarr;
              </a>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, { maxWidth: 280 });

        marker.on('click', () => {
          onSelectLocation(loc);
        });

        markersRef.current[loc.id] = marker;
      });
      } catch (err) {
        console.error('[InteractiveMap ERROR in initMap]:', err);
      }
    }

    initMap();

    return () => {
      isCancelled = true;
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [locations, center, zoom]);

  // Handle selectedLocation changes
  useEffect(() => {
    if (!selectedLocation || !mapInstanceRef.current) return;

    const marker = markersRef.current[selectedLocation.id];
    if (marker && selectedLocation.latitude && selectedLocation.longitude) {
      mapInstanceRef.current.flyTo(
        [selectedLocation.latitude, selectedLocation.longitude],
        13,
        { duration: 1.2 }
      );
      marker.openPopup();
    }
  }, [selectedLocation]);

  return (
    <div
      className={`relative w-full h-full min-h-[480px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-inner ${className}`}
      style={{ minHeight: '480px' }}
    >
      {/* Map Target Div - with explicit minimum and full height */}
      <div
        ref={mapContainerRef}
        className="w-full h-full min-h-[480px] z-10"
        style={{ minHeight: '480px', width: '100%', height: '100%' }}
      />

      {/* Top Left: Satellite vs Street Mode Switcher */}
      <div className="absolute top-3 left-12 sm:left-14 z-[400] flex items-center bg-black/75 backdrop-blur-md p-1 rounded-xl border border-white/20 shadow-lg">
        <button
          type="button"
          onClick={() => handleToggleLayer('satellite')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            mapMode === 'satellite'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <span>🛰️ Satellite</span>
        </button>
        <button
          type="button"
          onClick={() => handleToggleLayer('street')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            mapMode === 'street'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <span>🗺️ Street</span>
        </button>
      </div>

      {/* Floating Reset View Button */}
      <button
        onClick={handleResetView}
        type="button"
        title="Reset map view to Banaskantha District"
        className="absolute top-3 right-3 z-[400] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/95 hover:bg-white text-slate-800 border border-slate-200 shadow-md backdrop-blur transition-all active:scale-95"
      >
        <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden sm:inline">Reset View</span>
      </button>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-sm px-3 py-2.5 rounded-lg border border-slate-200 shadow-md text-xs space-y-1.5 hidden sm:block">
        <div className="font-bold text-[11px] text-slate-700 uppercase tracking-wider mb-1">
          Grid Status Map Key
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500 inline-block ring-2 ring-red-200"></span>
          <span className="text-slate-600 font-medium">Active Outage / Disruption</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
          <span className="text-slate-600 font-medium">Planned Maintenance</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
          <span className="text-slate-600 font-medium">Restored Power</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span>
          <span className="text-slate-600 font-medium">Normal Power Supply</span>
        </div>
      </div>
    </div>
  );
}
