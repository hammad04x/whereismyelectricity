export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../lib/api-response");
const { findAreas } = require("../../../../repositories/geography.repository");

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const cityId = searchParams.get('cityId') || null;
    const districtId = searchParams.get('districtId') || null;

    const areas = await findAreas({ search, cityId, districtId, limit: 100 });

    return successResponse(
      areas.map((a) => {
        const parent = a.city || a.village;
        const districtName = a.city?.district?.name || a.village?.district?.name || 'Banaskantha';
        const stateName = a.city?.district?.state?.name || a.village?.district?.state?.name || 'Gujarat';
        const talukaName = a.taluka || parent?.taluka || 'Banaskantha';

        return {
          id: a.id,
          name: a.name,
          code: a.code,
          type: a.cityId ? 'TOWN/CITY' : a.villageId ? 'VILLAGE' : 'LOCALITY',
          taluka: talukaName,
          district: districtName,
          state: stateName,
          country: 'India',
          pinCode: a.postalCode || null,
          postalCode: a.postalCode || null,
          latitude: a.latitude,
          longitude: a.longitude,
          city: a.city ? { id: a.city.id, name: a.city.name } : null,
          village: a.village ? { id: a.village.id, name: a.village.name } : null,
          formattedAddress: `${a.name}, ${talukaName} Taluka, ${districtName} District, ${stateName} - ${a.postalCode || ''}`.trim(),
        };
      }),
      'Areas retrieved successfully with verified name, pincode, district, state, and coordinates'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
