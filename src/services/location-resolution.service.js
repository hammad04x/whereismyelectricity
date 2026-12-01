const { prisma } = require('../lib/prisma');
const { activeFilter } = require('../repositories/base.repository');

const DEFAULT_MATCH_MAX_KM = 35; // Maximum distance to consider a GPS coordinate a valid match in district
const DEFAULT_DISCOVERY_RADIUS_KM = 10; // Default radius to find nearby villages/towns

/**
 * Calculates Great-Circle distance between two coordinates in kilometers using Haversine formula.
 */
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  if (
    lat1 === null ||
    lon1 === null ||
    lat2 === null ||
    lon2 === null ||
    lat1 === undefined ||
    lon1 === undefined ||
    lat2 === undefined ||
    lon2 === undefined
  ) {
    return Infinity;
  }

  const R = 6371; // Earth's mean radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // rounded to 1 decimal place
}

/**
 * Validates coordinate inputs.
 */
function validateCoordinates(lat, lng) {
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (isNaN(latitude) || isNaN(longitude)) {
    return { valid: false, error: 'Coordinates must be valid numbers' };
  }
  if (latitude < -90 || latitude > 90) {
    return { valid: false, error: 'Latitude must be between -90 and 90' };
  }
  if (longitude < -180 || longitude > 180) {
    return { valid: false, error: 'Longitude must be between -180 and 180' };
  }

  return { valid: true, latitude, longitude };
}

/**
 * Resolves visitor location from GPS coordinates or manual location IDs.
 */
async function resolveVisitorLocation({
  latitude = null,
  longitude = null,
  areaId = null,
  cityId = null,
  villageId = null,
  taluka = null,
  discoveryRadiusKm = DEFAULT_DISCOVERY_RADIUS_KM,
  source = 'MANUAL_SELECTION',
}) {
  const radius = Math.min(Math.max(parseFloat(discoveryRadiusKm) || DEFAULT_DISCOVERY_RADIUS_KM, 5), 50);

  // 1. If explicit areaId provided:
  if (areaId) {
    const area = await prisma.area.findFirst({
      where: activeFilter({ id: areaId }),
      include: {
        city: { include: { district: true } },
        village: { include: { district: true } },
      },
    });

    if (area) {
      const parent = area.city || area.village;
      const locTaluka = area.taluka || parent?.taluka || 'Banaskantha';
      const locType = area.cityId ? 'TOWN/CITY' : area.villageId ? 'VILLAGE' : 'LOCALITY';

      // Find nearby areas
      const nearby = await findNearbyLocations(area.latitude, area.longitude, locTaluka, area.id, radius);

      return {
        matched: true,
        selectedLocation: {
          id: area.id,
          name: area.name,
          type: locType,
          taluka: locTaluka,
          district: 'Banaskantha',
          state: 'Gujarat',
          postalCode: area.postalCode || null,
          latitude: area.latitude,
          longitude: area.longitude,
          distanceKm: 0,
        },
        nearbyLocations: nearby,
        discoveryRadiusKm: radius,
        locationSource: source,
      };
    }
  }

  // 2. If GPS coordinates provided:
  if (latitude !== null && longitude !== null) {
    const coordValidation = validateCoordinates(latitude, longitude);
    if (!coordValidation.valid) {
      return {
        matched: false,
        error: coordValidation.error,
        nearbyLocations: [],
        discoveryRadiusKm: radius,
        locationSource: 'GPS_CURRENT_VISIT',
      };
    }

    const { latitude: userLat, longitude: userLng } = coordValidation;

    // Load candidate active locations with coordinates
    const allAreas = await prisma.area.findMany({
      where: activeFilter({
        latitude: { not: null },
        longitude: { not: null },
      }),
      include: {
        city: { include: { district: true } },
        village: { include: { district: true } },
      },
    });

    let closestArea = null;
    let minDistance = Infinity;

    for (const a of allAreas) {
      const dist = calculateHaversineDistance(userLat, userLng, a.latitude, a.longitude);
      if (dist < minDistance) {
        minDistance = dist;
        closestArea = a;
      }
    }

    // Check if closest location is within reasonable coverage radius
    if (!closestArea || minDistance > DEFAULT_MATCH_MAX_KM) {
      return {
        matched: false,
        distanceKm: minDistance === Infinity ? null : minDistance,
        message: `Your device location is ${minDistance === Infinity ? 'outside' : `${minDistance} km from`} our Banaskantha service network. Please select your location manually.`,
        nearbyLocations: [],
        discoveryRadiusKm: radius,
        locationSource: 'GPS_CURRENT_VISIT',
      };
    }

    const parent = closestArea.city || closestArea.village;
    const locTaluka = closestArea.taluka || parent?.taluka || 'Banaskantha';
    const locType = closestArea.cityId ? 'TOWN/CITY' : closestArea.villageId ? 'VILLAGE' : 'LOCALITY';

    // Calculate nearby locations to the matched location within radius
    const nearby = await findNearbyLocations(
      closestArea.latitude,
      closestArea.longitude,
      locTaluka,
      closestArea.id,
      radius
    );

    return {
      matched: true,
      selectedLocation: {
        id: closestArea.id,
        name: closestArea.name,
        type: locType,
        taluka: locTaluka,
        district: 'Banaskantha',
        state: 'Gujarat',
        postalCode: closestArea.postalCode || null,
        latitude: closestArea.latitude,
        longitude: closestArea.longitude,
        distanceKm: minDistance,
      },
      nearbyLocations: nearby,
      discoveryRadiusKm: radius,
      locationSource: 'GPS_CURRENT_VISIT',
    };
  }

  // 3. Fallback by taluka or first city in Banaskantha
  const queryWhere = activeFilter();
  if (taluka) queryWhere.taluka = taluka;

  const defaultArea = await prisma.area.findFirst({
    where: queryWhere,
    include: {
      city: { include: { district: true } },
      village: { include: { district: true } },
    },
    orderBy: { name: 'asc' },
  });

  if (defaultArea) {
    const parent = defaultArea.city || defaultArea.village;
    const locTaluka = defaultArea.taluka || parent?.taluka || 'Banaskantha';
    const nearby = await findNearbyLocations(
      defaultArea.latitude,
      defaultArea.longitude,
      locTaluka,
      defaultArea.id,
      radius
    );

    return {
      matched: true,
      selectedLocation: {
        id: defaultArea.id,
        name: defaultArea.name,
        type: defaultArea.cityId ? 'TOWN/CITY' : defaultArea.villageId ? 'VILLAGE' : 'LOCALITY',
        taluka: locTaluka,
        district: 'Banaskantha',
        state: 'Gujarat',
        postalCode: defaultArea.postalCode || null,
        latitude: defaultArea.latitude,
        longitude: defaultArea.longitude,
        distanceKm: 0,
      },
      nearbyLocations: nearby,
      discoveryRadiusKm: radius,
      locationSource: 'MANUAL_SELECTION',
    };
  }

  return {
    matched: false,
    message: 'No geographical location found matching criteria.',
    nearbyLocations: [],
    discoveryRadiusKm: radius,
    locationSource: 'MANUAL_SELECTION',
  };
}

/**
 * Finds verified nearby mapped locations within radiusKm, excluding the selected location.
 */
async function findNearbyLocations(centerLat, centerLng, taluka, excludeAreaId, radiusKm) {
  if (!centerLat || !centerLng) {
    // If center coordinates missing, find areas in the same taluka
    const sameTalukaAreas = await prisma.area.findMany({
      where: activeFilter({
        id: { not: excludeAreaId },
        taluka,
      }),
      take: 6,
    });
    return sameTalukaAreas.map((a) => ({
      id: a.id,
      name: a.name,
      taluka: a.taluka,
      type: a.cityId ? 'TOWN/CITY' : 'VILLAGE',
      distanceKm: null,
      latitude: a.latitude,
      longitude: a.longitude,
    }));
  }

  const areas = await prisma.area.findMany({
    where: activeFilter({
      id: { not: excludeAreaId },
      latitude: { not: null },
      longitude: { not: null },
    }),
    include: {
      city: true,
      village: true,
    },
  });

  const nearby = [];

  for (const a of areas) {
    const dist = calculateHaversineDistance(centerLat, centerLng, a.latitude, a.longitude);
    if (dist <= radiusKm) {
      nearby.push({
        id: a.id,
        name: a.name,
        taluka: a.taluka || a.city?.taluka || a.village?.taluka || 'Banaskantha',
        type: a.cityId ? 'TOWN/CITY' : a.villageId ? 'VILLAGE' : 'LOCALITY',
        distanceKm: dist,
        latitude: a.latitude,
        longitude: a.longitude,
      });
    }
  }

  // Sort by distance ascending
  nearby.sort((a, b) => a.distanceKm - b.distanceKm);

  return nearby.slice(0, 25); // Up to 25 nearby locations within radius
}

module.exports = {
  calculateHaversineDistance,
  validateCoordinates,
  resolveVisitorLocation,
  findNearbyLocations,
};
