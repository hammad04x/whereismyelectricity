export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require('../../../../../lib/api-response');
const { resolveVisitorLocation } = require('../../../../../services/location-resolution.service');

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const {
      latitude,
      longitude,
      areaId,
      cityId,
      villageId,
      taluka,
      radiusKm,
      source = 'MANUAL_SELECTION',
    } = body;

    const result = await resolveVisitorLocation({
      latitude,
      longitude,
      areaId,
      cityId,
      villageId,
      taluka,
      discoveryRadiusKm: radiusKm,
      source,
    });

    if (!result.matched) {
      return successResponse(
        {
          matched: false,
          message: result.message || result.error || 'No matching location found within service area.',
          selectedLocation: null,
          nearbyLocations: [],
          discoveryRadiusKm: result.discoveryRadiusKm,
        },
        'Location search completed'
      );
    }

    return successResponse(result, 'Location resolved successfully');
  } catch (error) {
    return errorResponse(error);
  }
}

