export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require('../../../../lib/api-response');
const { getRichLocations } = require('../../../../services/geocoding.service');

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const taluka = searchParams.get('taluka') || '';
    const type = searchParams.get('type') || ''; // 'CITY' | 'VILLAGE' | 'AREA'
    const search = searchParams.get('search') || searchParams.get('q') || '';
    const pincode = searchParams.get('pincode') || searchParams.get('postalCode') || '';
    const page = Math.max(parseInt(searchParams.get('page'), 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit'), 10) || 50, 1), 100);

    const result = await getRichLocations({
      search,
      pincode,
      taluka,
      type,
      page,
      limit,
    });

    return successResponse(
      result.locations,
      'Locations retrieved successfully with exact name, pincode, district, state, and coordinates',
      {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
        source: result.source,
      }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
