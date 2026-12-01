export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../lib/api-response");
const { findOutages } = require("../../../../repositories/outage.repository");
const { serializePublicOutage } = require("../../../../serializers/outage.serializer");

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || null;
    const outageType = searchParams.get('outageType') || null;
    const priority = searchParams.get('priority') || null;
    const departmentId = searchParams.get('departmentId') || null;
    const areaId = searchParams.get('areaId') || null;
    const cityId = searchParams.get('cityId') || null;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 50);

    const result = await findOutages({
      search,
      status,
      outageType,
      priority,
      departmentId,
      areaId,
      cityId,
      page,
      limit,
    });

    return successResponse(
      result.items.map(serializePublicOutage),
      'Outages retrieved successfully',
      200,
      {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
