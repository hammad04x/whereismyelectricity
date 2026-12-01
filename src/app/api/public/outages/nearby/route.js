export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require('../../../../../lib/api-response');
const { getLocationSpecificOutages } = require('../../../../../services/location-outage.service');
const { prisma } = require('../../../../../lib/prisma');
const { activeFilter } = require('../../../../../repositories/base.repository');

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    let locationId = searchParams.get('locationId') || searchParams.get('areaId');
    const radiusKm = searchParams.get('radiusKm') || '10';
    const status = searchParams.get('status') || null;
    const outageType = searchParams.get('outageType') || null;
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '20';

    // If locationId not provided, default to first active Palanpur area
    if (!locationId) {
      const defaultArea = await prisma.area.findFirst({
        where: activeFilter({ taluka: 'Palanpur' }),
      });
      if (defaultArea) {
        locationId = defaultArea.id;
      }
    }

    if (!locationId) {
      return errorResponse(new Error('A valid locationId is required'), 400);
    }

    const result = await getLocationSpecificOutages({
      areaId: locationId,
      radiusKm,
      status,
      outageType,
      page,
      limit,
    });

    if (!result.location) {
      return errorResponse(new Error('The selected location could not be found or has been removed.'), 404);
    }

    return successResponse(
      {
        location: result.location,
        outages: result.outages,
        nearbyLocations: result.nearbyLocations,
      },
      'Location-specific outages retrieved successfully',
      result.meta
    );
  } catch (error) {
    return errorResponse(error);
  }
}

