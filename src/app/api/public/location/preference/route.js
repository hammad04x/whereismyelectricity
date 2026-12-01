export const dynamic = 'force-dynamic';
const { cookies } = require('next/headers');
const { successResponse, errorResponse } = require('../../../../../lib/api-response');
const {
  VISITOR_COOKIE_NAME,
  PREFERENCE_EXPIRY_DAYS,
  saveVisitorPreference,
  getVisitorPreference,
  clearVisitorPreference,
} = require('../../../../../lib/visitor-preference');
const { resolveVisitorLocation } = require('../../../../../services/location-resolution.service');

/**
 * GET /api/public/location/preference
 * Reads anonymous visitor cookie and returns saved location context.
 */
export async function GET(request) {
  try {
    const cookieStore = cookies();
    const visitorCookie = cookieStore.get(VISITOR_COOKIE_NAME);

    if (!visitorCookie || !visitorCookie.value) {
      return successResponse({
        hasSavedPreference: false,
        preference: null,
        location: null,
      }, 'No saved preference found');
    }

    const preference = await getVisitorPreference(visitorCookie.value);

    if (!preference) {
      // Invalid or expired token: clear cookie
      cookieStore.set(VISITOR_COOKIE_NAME, '', {
        path: '/',
        maxAge: 0,
        expires: new Date(0),
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
      return successResponse({
        hasSavedPreference: false,
        preference: null,
        location: null,
      }, 'Saved preference expired or not found');
    }

    // Resolve location details from preference
    const resolved = await resolveVisitorLocation({
      areaId: preference.preferredAreaId,
      cityId: preference.preferredCityId,
      villageId: preference.preferredVillageId,
      taluka: preference.preferredTaluka,
      source: 'EXISTING_SAVED_PREFERENCE',
    });

    return successResponse({
      hasSavedPreference: true,
      preference: {
        id: preference.id,
        locationSource: preference.locationSource,
        expiresAt: preference.expiresAt,
        preferredTaluka: preference.preferredTaluka,
      },
      location: resolved.selectedLocation || null,
      nearbyLocations: resolved.nearbyLocations || [],
    }, 'Saved location preference retrieved successfully');
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * POST /api/public/location/preference
 * Saves location preference and issues secure HttpOnly cookie.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const areaId = body.areaId || body.preferredAreaId || null;
    const cityId = body.cityId || body.preferredCityId || null;
    const villageId = body.villageId || body.preferredVillageId || null;
    const taluka = body.taluka || body.preferredTaluka || null;
    const locationSource = body.locationSource || 'MANUAL_SELECTION';

    if (!areaId && !cityId && !villageId && !taluka) {
      return errorResponse(new Error('At least one valid geographical identifier is required'), 400);
    }

    const cookieStore = cookies();
    const existingCookie = cookieStore.get(VISITOR_COOKIE_NAME);

    const { rawToken, expiresAt, preference } = await saveVisitorPreference({
      rawToken: existingCookie?.value || null,
      preferredAreaId: areaId || null,
      preferredCityId: cityId || null,
      preferredVillageId: villageId || null,
      preferredTaluka: taluka || null,
      locationSource,
    });

    // Set secure HttpOnly cookie
    cookieStore.set(VISITOR_COOKIE_NAME, rawToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: PREFERENCE_EXPIRY_DAYS * 24 * 60 * 60,
    });

    // Return resolved location context
    const resolved = await resolveVisitorLocation({
      areaId: preference.preferredAreaId,
      cityId: preference.preferredCityId,
      villageId: preference.preferredVillageId,
      taluka: preference.preferredTaluka,
      source: locationSource,
    });

    return successResponse({
      saved: true,
      preference: {
        id: preference.id,
        locationSource: preference.locationSource,
        expiresAt: preference.expiresAt,
      },
      location: resolved.selectedLocation || null,
      nearbyLocations: resolved.nearbyLocations || [],
    }, 'Location preference remembered successfully on this site');
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * DELETE /api/public/location/preference
 * Clears saved preference from database and removes cookie.
 */
export async function DELETE(request) {
  try {
    const cookieStore = cookies();
    const visitorCookie = cookieStore.get(VISITOR_COOKIE_NAME);

    if (visitorCookie && visitorCookie.value) {
      await clearVisitorPreference(visitorCookie.value);
      cookieStore.set(VISITOR_COOKIE_NAME, '', {
        path: '/',
        maxAge: 0,
        expires: new Date(0),
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
    }

    return successResponse({
      cleared: true,
    }, 'Location preference cleared successfully');
  } catch (error) {
    return errorResponse(error);
  }
}
