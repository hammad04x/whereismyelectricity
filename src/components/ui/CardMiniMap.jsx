'use client';

import React, { useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react';

export default function CardMiniMap({
  areas = [],
  outageType = 'EMERGENCY',
  status = 'ACTIVE',
  className = '',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Find the primary area with coordinates
  const validAreas = areas.filter((a) => a.latitude && a.longitude);
  const primaryArea = validAreas[0] || null;

  const lat = primaryArea ? Number(primaryArea.latitude) : 24.1722;
  const lng = primaryArea ? Number(primaryArea.longitude) : 72.4346;
  const isEmergency = outageType === 'EMERGENCY';
  const isPlanned = outageType === 'PLANNED';
  const isRestored = status === 'RESTORED';

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let L;
    let isCancelled = false;

    async function initMiniMap() {
      try {
        const leafletModule = await import('leaflet');
        L = leafletModule.default || leafletModule;

        if (isCancelled || !mapContainerRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        // Initialize compact mini-map
        const map = L.map(mapContainerRef.current, {
          center: [lat, lng],
          zoom: validAreas.length > 1 ? 11 : 13,
          zoomControl: false,
          scrollWheelZoom: false,
          dragging: false,
          touchZoom: false,
          doubleClickZoom: false,
          boxZoom: false,
          keyboard: false,
          attributionControl: false,
        });

        mapInstanceRef.current = map;

        // OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
        }).addTo(map);

        // Styling colors based on status
        const pinColor = isRestored
          ? '#10b981'
          : isEmergency
          ? '#ef4444'
          : '#f59e0b';

        // Draw highlighted area circle and marker for each affected area
        const targetAreas =
          validAreas.length > 0
            ? validAreas
            : [{ latitude: lat, longitude: lng, areaName: 'Grid Zone' }];

        targetAreas.forEach((area) => {
          const aLat = Number(area.latitude);
          const aLng = Number(area.longitude);

          // Highlighted radius circle around affected area
          L.circle([aLat, aLng], {
            radius: 800,
            color: pinColor,
            fillColor: pinColor,
            fillOpacity: 0.25,
            weight: 2,
          }).addTo(map);

          // Custom marker
          const icon = L.divIcon({
            html: `
              <div class="relative flex items-center justify-center w-6 h-6">
                ${
                  isEmergency && !isRestored
                    ? '<span class="absolute -top-1 -left-1 w-8 h-8 rounded-full bg-red-500/40 animate-ping pointer-events-none"></span>'
                    : ''
                }
                <div style="background-color: ${pinColor};" class="w-6 h-6 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-[10px] font-bold">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-3 h-3">
                    <path fill-rule="evenodd" d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z" clip-rule="evenodd" />
                  </svg>
                </div>
              </div>
            `,
            className: 'custom-leaflet-marker',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          L.marker([aLat, aLng], { icon }).addTo(map);
        });

        // Trigger resize calculation
        setTimeout(() => {
          if (!isCancelled && mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 150);

        setTimeout(() => {
          if (!isCancelled && mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 450);
      } catch (err) {
        // Fallback gracefully without breaking UI
      }
    }

    initMiniMap();

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [lat, lng, isEmergency, isPlanned, isRestored, validAreas.length]);

  return (
    <div
      className={`relative w-full h-36 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 ${className}`}
    >
      {/* Map Canvas */}
      <div
        ref={mapContainerRef}
        className="w-full h-full z-10"
        style={{ minHeight: '144px', width: '100%', height: '100%' }}
      />

      {/* Floating Location Overlay Badge */}
      <div className="absolute bottom-2 left-2 z-[400] bg-white/95 backdrop-blur-xs px-2 py-1 rounded-md border border-slate-200 text-[11px] font-semibold text-slate-800 shadow-xs flex items-center gap-1 max-w-[80%] truncate">
        <MapPin
          className={`w-3 h-3 shrink-0 ${
            isRestored
              ? 'text-emerald-600'
              : isEmergency
              ? 'text-rose-600'
              : 'text-amber-600'
          }`}
        />
        <span className="truncate">
          {primaryArea?.areaName || 'Banaskantha Grid Zone'}
          {primaryArea?.postalCode ? ` (${primaryArea.postalCode})` : ''}
        </span>
      </div>

      {/* Floating Affected Zone Indicator */}
      <div className="absolute top-2 right-2 z-[400]">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-white shadow-xs ${
            isRestored
              ? 'bg-emerald-600'
              : isEmergency
              ? 'bg-rose-600'
              : 'bg-amber-600'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {isRestored
            ? 'Restored Zone'
            : isEmergency
            ? 'Outage Zone'
            : 'Maintenance Zone'}
        </span>
      </div>
    </div>
  );
}
