const crypto = require('crypto');
const { prisma } = require('./prisma');

const VISITOR_COOKIE_NAME = 'pg_visitor_loc';
const PREFERENCE_EXPIRY_DAYS = 30;

function hashVisitorToken(token) {
  if (!token) return '';
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateVisitorToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Saves or updates an anonymous visitor's location preference.
 */
async function saveVisitorPreference({
  rawToken = null,
  preferredAreaId = null,
  preferredCityId = null,
  preferredVillageId = null,
  preferredDistrictId = null,
  preferredStateId = null,
  preferredTaluka = null,
  locationSource = 'MANUAL_SELECTION',
}) {
  const token = rawToken || generateVisitorToken();
  const visitorTokenHash = hashVisitorToken(token);
  const expiresAt = new Date(Date.now() + PREFERENCE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  // If areaId is provided, also populate parent city/village/district/taluka if not provided
  if (preferredAreaId) {
    const area = await prisma.area.findFirst({
      where: { id: preferredAreaId, is_deleted: false },
      include: {
        city: { include: { district: true } },
        village: { include: { district: true } },
      },
    });

    if (area) {
      if (!preferredCityId && area.cityId) preferredCityId = area.cityId;
      if (!preferredVillageId && area.villageId) preferredVillageId = area.villageId;
      if (!preferredTaluka) preferredTaluka = area.taluka || area.city?.taluka || area.village?.taluka;
      if (!preferredDistrictId) preferredDistrictId = area.city?.districtId || area.village?.districtId;
      if (!preferredStateId) preferredStateId = area.city?.district?.stateId || area.village?.district?.stateId;
    }
  }

  const preference = await prisma.anonymousVisitorPreference.upsert({
    where: { visitorTokenHash },
    update: {
      preferredAreaId,
      preferredCityId,
      preferredVillageId,
      preferredDistrictId,
      preferredStateId,
      preferredTaluka,
      locationSource,
      expiresAt,
      is_deleted: false,
      deletedAt: null,
      deletedBy: null,
    },
    create: {
      visitorTokenHash,
      preferredAreaId,
      preferredCityId,
      preferredVillageId,
      preferredDistrictId,
      preferredStateId,
      preferredTaluka,
      locationSource,
      expiresAt,
    },
  });

  return {
    rawToken: token,
    expiresAt,
    preference,
  };
}

/**
 * Retrieves the saved preference for an anonymous visitor by raw cookie token.
 */
async function getVisitorPreference(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;

  const visitorTokenHash = hashVisitorToken(rawToken);

  const preference = await prisma.anonymousVisitorPreference.findFirst({
    where: {
      visitorTokenHash,
      is_deleted: false,
      expiresAt: { gt: new Date() },
    },
    include: {
      area: {
        include: {
          city: { include: { district: true } },
          village: { include: { district: true } },
        },
      },
      city: { include: { district: true } },
      village: { include: { district: true } },
      district: true,
      state: true,
    },
  });

  if (!preference) return null;

  // Confirm that any referenced location entity has not been soft-deleted
  if (preference.area && preference.area.is_deleted) return null;
  if (preference.city && preference.city.is_deleted) return null;
  if (preference.village && preference.village.is_deleted) return null;

  return preference;
}

/**
 * Soft-deletes the preference record and revokes the visitor identifier.
 */
async function clearVisitorPreference(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return;

  const visitorTokenHash = hashVisitorToken(rawToken);

  await prisma.anonymousVisitorPreference.updateMany({
    where: { visitorTokenHash, is_deleted: false },
    data: {
      is_deleted: true,
      deletedAt: new Date(),
    },
  });
}

module.exports = {
  VISITOR_COOKIE_NAME,
  PREFERENCE_EXPIRY_DAYS,
  hashVisitorToken,
  generateVisitorToken,
  saveVisitorPreference,
  getVisitorPreference,
  clearVisitorPreference,
};

