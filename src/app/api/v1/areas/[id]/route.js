export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { findAreaById } = require("../../../../../repositories/geography.repository");
const { findOutages } = require("../../../../../repositories/outage.repository");
const { serializePublicOutage } = require("../../../../../serializers/outage.serializer");
const { NotFoundError } = require("../../../../../lib/errors");

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const area = await findAreaById(id);

    if (!area) {
      throw new NotFoundError('Geographical area not found');
    }

    // Fetch active and upcoming outages for this area
    const [activeOutagesResult, upcomingShutdownsResult] = await Promise.all([
      findOutages({
        areaId: id,
        status: 'ACTIVE',
        limit: 10,
      }),
      findOutages({
        areaId: id,
        status: 'SCHEDULED',
        limit: 10,
      }),
    ]);

    return successResponse(
      {
        area: {
          id: area.id,
          name: area.name,
          code: area.code,
          postalCode: area.postalCode,
          latitude: area.latitude,
          longitude: area.longitude,
          city: area.city ? { id: area.city.id, name: area.city.name } : null,
          village: area.village ? { id: area.village.id, name: area.village.name } : null,
          district: area.city?.district || area.village?.district || null,
          feeders: (area.feederAreas || []).map((fa) => ({
            id: fa.feeder?.id,
            name: fa.feeder?.name,
            code: fa.feeder?.feederCode,
          })),
        },
        activeOutages: activeOutagesResult.items.map(serializePublicOutage),
        upcomingShutdowns: upcomingShutdownsResult.items.map(serializePublicOutage),
      },
      'Area profile retrieved successfully'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
