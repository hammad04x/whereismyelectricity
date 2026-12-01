'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  MapPin,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import boundaryData from '../../data/banaskantha-boundary-clean.json';

export default function OutageDetailInteractiveMap({
  areas = [],
  outageType = 'EMERGENCY',
  status = 'ACTIVE',
  outageTitle = 'Outage Location',
  className = '',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const boundaryLayerRef = useRef(null);
  const markersGroupRef = useRef(null);

  const [mapMode, setMapMode] = useState('satellite'); // 'satellite' | 'street'
  const [activeAreaName, setActiveAreaName] = useState('');

  // Extract coordinates for valid areas
  const validAreas = areas.filter((a) => a.latitude && a.longitude);
  const primaryArea = validAreas[0] || null;

  const defaultLat = primaryArea ? Number(primaryArea.latitude) : 24.1722;
  const defaultLng = primaryArea ? Number(primaryArea.longitude) : 72.4346;

  const isEmergency = outageType === 'EMERGENCY';
  const isRestored = status === 'RESTORED';

  // Tile layers definition
  const SATELLITE_URL =
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  const SATELLITE_ATTRIBUTION =
    '&copy; Esri, Maxar, Earthstar Geographics | Banaskantha PowerGrid';

  const STREET_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const STREET_ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors | Banaskantha PowerGrid';

  // Toggle map style between Satellite and Street
  const handleToggleLayer = (mode) => {
    setMapMode(mode);
    if (!mapInstanceRef.current || !tileLayerRef.current) return;

    mapInstanceRef.current.removeLayer(tileLayerRef.current);

    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default || leafletModule;
      if (!mapInstanceRef.current) return;

      const newUrl = mode === 'satellite' ? SATELLITE_URL : STREET_URL;
      const newAttr =
        mode === 'satellite' ? SATELLITE_ATTRIBUTION : STREET_ATTRIBUTION;

      tileLayerRef.current = L.tileLayer(newUrl, {
        attribution: newAttr,
        maxZoom: 18,
      }).addTo(mapInstanceRef.current);

      // Keep boundary and markers on top
      if (boundaryLayerRef.current) {
        boundaryLayerRef.current.bringToFront();
      }
      if (markersGroupRef.current) {
        markersGroupRef.current.bringToFront();
      }
    });
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  };

  // Reset view to focus on the affected areas
  const handleResetToIncident = () => {
    if (!mapInstanceRef.current) return;
    if (validAreas.length > 0) {
      import('leaflet').then((leafletModule) => {
        const L = leafletModule.default || leafletModule;
        const bounds = L.latLngBounds(
          validAreas.map((a) => [Number(a.latitude), Number(a.longitude)])
        );
        mapInstanceRef.current.flyToBounds(bounds.pad(0.35), {
          duration: 1.2,
          maxZoom: 14,
        });
      });
    } else {
      mapInstanceRef.current.flyTo([defaultLat, defaultLng], 12, {
        duration: 1.2,
      });
    }
  };

  // Fit view to entire Banaskantha District boundary
  const handleFitDistrict = () => {
    if (mapInstanceRef.current && boundaryLayerRef.current) {
      mapInstanceRef.current.flyToBounds(
        boundaryLayerRef.current.getBounds().pad(0.08),
        {
          duration: 1.2,
        }
      );
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let L;
    let isCancelled = false;

    async function initInteractiveMap() {
      try {
        const leafletModule = await import('leaflet');
        L = leafletModule.default || leafletModule;

        if (isCancelled || !mapContainerRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        // Initialize Map
        const map = L.map(mapContainerRef.current, {
          center: [defaultLat, defaultLng],
          zoom: validAreas.length > 0 ? 12 : 10,
          zoomControl: false, // We render custom high-visibility controls
          scrollWheelZoom: true,
          dragging: true,
          touchZoom: true,
          doubleClickZoom: true,
        });

        mapInstanceRef.current = map;

        // Base Tile Layer (Default to Satellite like Image 2)
        tileLayerRef.current = L.tileLayer(SATELLITE_URL, {
          attribution: SATELLITE_ATTRIBUTION,
          maxZoom: 18,
        }).addTo(map);

        // Render Banaskantha District Boundary Polygon (Glowing Cyan Outline)
        boundaryLayerRef.current = L.geoJSON(boundaryData, {
          style: {
            color: '#00e5ff', // Neon Cyan / Electric Blue boundary
            weight: 3.5,
            opacity: 0.95,
            fillColor: '#0ea5e9',
            fillOpacity: 0.16,
            lineCap: 'round',
            lineJoin: 'round',
          },
        }).addTo(map);

        // Neighboring region text markers (Rajasthan, Patan, Mehsana)
        const addRegionLabel = (coords, text) => {
          const labelIcon = L.divIcon({
            html: `
              <div class="px-2 py-0.5 rounded bg-black/60 backdrop-blur-xs border border-white/20 text-white text-[11px] font-bold tracking-wide pointer-events-none select-none shadow-sm whitespace-nowrap">
                ${text}
              </div>
            `,
            className: 'custom-region-label',
            iconSize: [80, 22],
            iconAnchor: [40, 11],
          });
          L.marker(coords, { icon: labelIcon, interactive: false }).addTo(map);
        };

        // Neighbor labels around Banaskantha
        addRegionLabel([24.62, 72.7], 'Rajasthan (North)');
        addRegionLabel([23.85, 71.95], 'Patan District');
        addRegionLabel([23.7, 72.4], 'Mehsana District');

        // Incident marker styling
        const pinColor = isRestored
          ? '#10b981'
          : isEmergency
          ? '#ef4444'
          : '#f59e0b';

        const markersGroup = L.layerGroup().addTo(map);
        markersGroupRef.current = markersGroup;

        const targetAreas =
          validAreas.length > 0
            ? validAreas
            : [
                {
                  latitude: defaultLat,
                  longitude: defaultLng,
                  areaName: 'Banaskantha Grid Zone',
                },
              ];

        targetAreas.forEach((area, idx) => {
          const aLat = Number(area.latitude);
          const aLng = Number(area.longitude);
          const areaTitle = area.areaName || area.cityName || 'Incident Zone';

          if (idx === 0) {
            setActiveAreaName(areaTitle);
          }

          // Glowing Incident Radius Circle
          L.circle([aLat, aLng], {
            radius: 1600,
            color: pinColor,
            fillColor: pinColor,
            fillOpacity: 0.28,
            weight: 2.5,
            dashArray: isEmergency ? '4, 4' : null,
          }).addTo(markersGroup);

          // Pulsing Marker Pin
          const pinHtml = `
            <div class="relative flex items-center justify-center w-8 h-8 cursor-pointer group">
              ${
                isEmergency && !isRestored
                  ? '<span class="absolute -top-1.5 -left-1.5 w-11 h-11 rounded-full bg-red-500/50 animate-ping pointer-events-none"></span>'
                  : ''
              }
              <div style="background-color: ${pinColor};" class="w-8 h-8 rounded-full border-2 border-white shadow-xl flex items-center justify-center text-white font-bold transition-transform group-hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4 text-white">
                  <path fill-rule="evenodd" d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z" clip-rule="evenodd" />
                </svg>
              </div>
            </div>
          `;

          const pinIcon = L.divIcon({
            html: pinHtml,
            className: 'custom-incident-pin',
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          });

          const marker = L.marker([aLat, aLng], { icon: pinIcon }).addTo(
            markersGroup
          );

          // Interactive popup
          marker.bindPopup(`
            <div class="p-2 font-sans">
              <div class="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-1">
                <span>📍 ${areaTitle}</span>
              </div>
              <p class="text-[11px] text-slate-600 mb-1">
                ${area.postalCode ? `PIN Code: ${area.postalCode}` : 'Banaskantha'}
              </p>
              <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white" style="background-color: ${pinColor};">
                ${
                  isRestored
                    ? 'Restored'
                    : isEmergency
                    ? 'Active Outage'
                    : 'Scheduled Maintenance'
                }
              </span>
            </div>
          `);
        });

        // Focus bounds on load
        if (validAreas.length > 1) {
          const bounds = L.latLngBounds(
            validAreas.map((a) => [Number(a.latitude), Number(a.longitude)])
          );
          map.fitBounds(bounds.pad(0.35));
        } else if (validAreas.length === 1) {
          map.setView([defaultLat, defaultLng], 12);
        } else {
          map.fitBounds(boundaryLayerRef.current.getBounds().pad(0.08));
        }

        // Invalidate size to ensure crisp rendering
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
      } catch (err) {
        console.error('Failed to initialize outage detail map:', err);
      }
    }

    initInteractiveMap();

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [defaultLat, defaultLng, isEmergency, isRestored, validAreas.length]);

  return (
    <div
      className={`relative w-full h-full min-h-[480px] lg:min-h-[580px] rounded-2xl overflow-hidden border border-slate-300 shadow-md bg-slate-900 ${className}`}
    >
      {/* Map Canvas */}
      <div
        ref={mapContainerRef}
        className="w-full h-full z-10"
        style={{ width: '100%', height: '100%', minHeight: '480px' }}
      />

      {/* Top Left: Map Style Switcher (Satellite vs Street) */}
      <div className="absolute top-4 left-4 z-[400] flex items-center bg-black/75 backdrop-blur-md p-1 rounded-xl border border-white/20 shadow-lg">
        <button
          type="button"
          onClick={() => handleToggleLayer('satellite')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            mapMode === 'satellite'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <span>🛰️ Satellite</span>
        </button>
        <button
          type="button"
          onClick={() => handleToggleLayer('street')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            mapMode === 'street'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <span>🗺️ Street Map</span>
        </button>
      </div>

      {/* Top Right: Zoom and Recenter Controls */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="w-9 h-9 rounded-xl bg-white/95 text-slate-800 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center transition-colors hover:text-blue-600"
          title="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="w-9 h-9 rounded-xl bg-white/95 text-slate-800 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center transition-colors hover:text-blue-600"
          title="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetToIncident}
          aria-label="Recenter Incident"
          className="w-9 h-9 rounded-xl bg-white/95 text-slate-800 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center transition-colors hover:text-blue-600"
          title="Center on Incident Location"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleFitDistrict}
          aria-label="Fit Banaskantha District"
          className="px-2.5 h-9 rounded-xl bg-white/95 text-slate-800 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center text-[11px] font-bold transition-colors hover:text-blue-600"
          title="Show Entire Banaskantha District"
        >
          District
        </button>
      </div>

      {/* Bottom Floating Legend & District Identification */}
      <div className="absolute bottom-4 left-4 right-4 z-[400] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* District Boundary Identifier */}
        <div className="pointer-events-auto bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 shadow-lg flex items-center gap-2 text-xs text-white">
          <span className="w-3.5 h-3.5 rounded-xs border-2 border-[#00e5ff] bg-[#0ea5e9]/30 inline-block shrink-0" />
          <span className="font-semibold text-slate-200">
            Banaskantha District
          </span>
          <span className="text-slate-400">•</span>
          <span className="text-amber-300 font-medium truncate max-w-[180px]">
            {activeAreaName || 'Incident Area'}
          </span>
        </div>

        {/* Live Outage Zone Status Tag */}
        <div className="pointer-events-auto bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 shadow-lg flex items-center gap-2 text-xs font-bold">
          <span
            className={`w-2 h-2 rounded-full ${
              isRestored
                ? 'bg-emerald-400'
                : isEmergency
                ? 'bg-rose-500 animate-pulse'
                : 'bg-amber-400'
            }`}
          />
          <span
            className={
              isRestored
                ? 'text-emerald-400'
                : isEmergency
                ? 'text-rose-400'
                : 'text-amber-400'
            }
          >
            {isRestored
              ? 'RESTORATION CONFIRMED'
              : isEmergency
              ? 'ACTIVE OUTAGE ZONE'
              : 'MAINTENANCE SHUTDOWN'}
          </span>
        </div>
      </div>
    </div>
  );
}

