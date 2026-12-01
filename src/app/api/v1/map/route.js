export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require('../../../../lib/api-response');
const { getMapLocations } = require('../../../../repositories/geography.repository');

export async function GET(request) {
  try {
    const locations = await getMapLocations();
    return successResponse({
      district: 'Banaskantha',
      state: 'Gujarat',
      center: [24.1722, 72.4346],
      zoom: 10,
      talukas: [
        'Palanpur',
        'Vadgam',
        'Danta',
        'Hadad',
        'Amirgadh',
        'Deesa',
        'Kankrej',
        'Ogad',
        'Dhanera',
        'Dantiwada',
      ],
      totalLocations: locations.length,
      locations,
    }, 'Banaskantha geographical map data retrieved successfully');
  } catch (error) {
    return errorResponse(error);
  }
}

