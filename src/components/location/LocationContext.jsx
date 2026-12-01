'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyLocations, setNearbyLocations] = useState([]);
  const [locationSource, setLocationSource] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [manualRememberIntent, setManualRememberIntent] = useState(false);
  const [gpsError, setGpsError] = useState(null);

  // Initialize: check if saved preference exists on server
  useEffect(() => {
    let mounted = true;

    async function checkSavedPreference() {
      try {
        const res = await fetch('/api/public/location/preference');
        const json = await res.json();

        if (!mounted) return;

        if (json.success && json.data.hasSavedPreference && json.data.location) {
          setCurrentLocation(json.data.location);
          setNearbyLocations(json.data.nearbyLocations || []);
          setLocationSource('EXISTING_SAVED_PREFERENCE');
          setIsSaved(true);
          setIsLoading(false);
        } else {
          // Check session memory (for visitors who selected 'This time' or manual during session)
          const sessionSaved = sessionStorage.getItem('pg_session_loc');
          if (sessionSaved) {
            try {
              const parsed = JSON.parse(sessionSaved);
              setCurrentLocation(parsed.location);
              setNearbyLocations(parsed.nearbyLocations || []);
              setLocationSource(parsed.source || 'MANUAL_SELECTION');
              setIsSaved(false);
              setIsLoading(false);
              return;
            } catch (e) {
              // ignore parse error
            }
          }

          // Do NOT auto-open modal! Users can browse pages freely without disruptive popups.
          setIsLoading(false);
          setOnboardingOpen(false);
        }
      } catch (err) {
        if (mounted) {
          setIsLoading(false);
          setOnboardingOpen(false);
        }
      }
    }

    checkSavedPreference();

    return () => {
      mounted = false;
    };
  }, []);

  // OPTION 1: "Use my current location this time"
  const handleOption1ThisTime = useCallback(() => {
    setGpsError(null);
    setIsLoading(true);

    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. Please choose manually.');
      setIsLoading(false);
      setSelectorOpen(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch('/api/public/location/resolve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              source: 'GPS_CURRENT_VISIT',
            }),
          });
          const json = await res.json();

          if (json.success && json.data.matched && json.data.selectedLocation) {
            setCurrentLocation(json.data.selectedLocation);
            setNearbyLocations(json.data.nearbyLocations || []);
            setLocationSource('GPS_CURRENT_VISIT');
            setIsSaved(false);

            // Save in session storage for current visit only (NO persistent server cookie)
            sessionStorage.setItem(
              'pg_session_loc',
              JSON.stringify({
                location: json.data.selectedLocation,
                nearbyLocations: json.data.nearbyLocations || [],
                source: 'GPS_CURRENT_VISIT',
              })
            );

            setOnboardingOpen(false);
          } else {
            setGpsError(json.data?.message || 'Could not match GPS to Banaskantha network.');
            setSelectorOpen(true);
          }
        } catch (e) {
          setGpsError('Failed to resolve location. Please select manually.');
          setSelectorOpen(true);
        } finally {
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
        setGpsError(
          err.code === 1
            ? 'Location permission was denied. You can select your village or city manually.'
            : 'Device location timed out or unavailable. Please select manually.'
        );
        setSelectorOpen(true);
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  }, []);

  // OPTION 2: "Remember my location on this site"
  const handleOption2Remember = useCallback(
    (useGps = true) => {
      setGpsError(null);

      if (!useGps) {
        // User wants manual selection with remember preference
        setManualRememberIntent(true);
        setOnboardingOpen(false);
        setSelectorOpen(true);
        return;
      }

      setIsLoading(true);

      if (!navigator.geolocation) {
        setGpsError('Geolocation is not supported. Please select your location manually.');
        setManualRememberIntent(true);
        setIsLoading(false);
        setSelectorOpen(true);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            // First resolve GPS to verified location
            const resolveRes = await fetch('/api/public/location/resolve', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                source: 'GPS_SAVED_PREFERENCE',
              }),
            });
            const resolveJson = await resolveRes.json();

            if (resolveJson.success && resolveJson.data.matched && resolveJson.data.selectedLocation) {
              const loc = resolveJson.data.selectedLocation;

              // Save to server with persistent anonymous cookie
              const prefRes = await fetch('/api/public/location/preference', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  areaId: loc.id,
                  taluka: loc.taluka,
                  locationSource: 'GPS_SAVED_PREFERENCE',
                }),
              });
              const prefJson = await prefRes.json();

              if (prefJson.success) {
                setCurrentLocation(loc);
                setNearbyLocations(resolveJson.data.nearbyLocations || []);
                setLocationSource('GPS_SAVED_PREFERENCE');
                setIsSaved(true);
                setOnboardingOpen(false);
              }
            } else {
              setGpsError(resolveJson.data?.message || 'Could not match GPS to Banaskantha.');
              setManualRememberIntent(true);
              setSelectorOpen(true);
            }
          } catch (e) {
            setGpsError('Location resolution failed. Please select manually.');
            setManualRememberIntent(true);
            setSelectorOpen(true);
          } finally {
            setIsLoading(false);
          }
        },
        (err) => {
          setIsLoading(false);
          setGpsError('Location access was denied or unavailable. Please select your area manually.');
          setManualRememberIntent(true);
          setSelectorOpen(true);
        },
        { timeout: 10000, enableHighAccuracy: false }
      );
    },
    []
  );

  // OPTION 3: "Choose my location manually" (No GPS request)
  const handleOption3Manual = useCallback(() => {
    setGpsError(null);
    setManualRememberIntent(false);
    setOnboardingOpen(false);
    setSelectorOpen(true);
  }, []);

  // Save selection from manual selector
  const selectLocationManual = useCallback(
    async (location, remember = false) => {
      setIsLoading(true);

      try {
        if (remember) {
          const res = await fetch('/api/public/location/preference', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              areaId: location.id,
              taluka: location.taluka,
              locationSource: 'MANUAL_SELECTION',
            }),
          });
          const json = await res.json();
          if (json.success) {
            setCurrentLocation(location);
            setIsSaved(true);
            setLocationSource('MANUAL_SELECTION');
          }
        } else {
          // Session only
          setCurrentLocation(location);
          setIsSaved(false);
          setLocationSource('MANUAL_SELECTION');
          sessionStorage.setItem(
            'pg_session_loc',
            JSON.stringify({
              location,
              nearbyLocations: [],
              source: 'MANUAL_SELECTION',
            })
          );
        }

        // Fetch nearby locations for this selection
        const resNear = await fetch(`/api/public/outages/nearby?locationId=${location.id}&limit=1`);
        const jsonNear = await resNear.json();
        if (jsonNear.success && jsonNear.data.nearbyLocations) {
          setNearbyLocations(jsonNear.data.nearbyLocations);
        }

        setSelectorOpen(false);
        setOnboardingOpen(false);
      } catch (e) {
        console.error('Failed to set manual location', e);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Clear saved preference
  const clearSavedPreference = useCallback(async () => {
    try {
      await fetch('/api/public/location/preference', { method: 'DELETE' });
      sessionStorage.removeItem('pg_session_loc');
      setIsSaved(false);
      setLocationSource(null);
      // Re-open onboarding or reset to default
      setOnboardingOpen(true);
    } catch (e) {
      console.error('Failed to clear preference', e);
    }
  }, []);

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        nearbyLocations,
        locationSource,
        isSaved,
        isLoading,
        onboardingOpen,
        selectorOpen,
        gpsError,
        manualRememberIntent,
        openOnboarding: () => setOnboardingOpen(true),
        closeOnboarding: () => setOnboardingOpen(false),
        openSelector: () => setSelectorOpen(true),
        closeSelector: () => setSelectorOpen(false),
        handleOption1ThisTime,
        handleOption2Remember,
        handleOption3Manual,
        selectLocationManual,
        clearSavedPreference,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}

