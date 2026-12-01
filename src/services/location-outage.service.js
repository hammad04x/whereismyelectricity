const { prisma } = require('../lib/prisma');
const { activeFilter } = require('../repositories/base.repository');
const { serializePublicOutage } = require('../serializers/outage.serializer');
const { findNearbyLocations } = require('./location-resolution.service');

/**
 * Retrieves outages for a specific location using strict server-side and database-level filtering.
 * Never fetches all outages into memory.
 */
async function getLocationSpecificOutages({
  areaId,
  radiusKm = 10,
  status = null,
  outageType = null,
  page = 1,
  limit = 20,
}) {
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
  const skip = (safePage - 1) * safeLimit;

  // 1. Validate area and gather geographical and feeder relations
  const area = await prisma.area.findFirst({
    where: activeFilter({ id: areaId }),
    include: {
      city: { include: { district: true } },
      village: { include: { district: true } },
      feederAreas: {
        where: {
          is_deleted: false,
          feeder: { is_deleted: false },
        },
        select: { feederId: true },
      },
    },
  });

  if (!area) {
    return {
      location: null,
      outages: [],
      nearbyLocations: [],
      meta: { page: safePage, limit: safeLimit, total: 0, totalPages: 0 },
    };
  }

  const parent = area.city || area.village;
  const taluka = area.taluka || parent?.taluka || 'Banaskantha';
  const feederIds = area.feederAreas.map((fa) => fa.feederId).filter(Boolean);

  // 2. Build strict database-level WHERE clause
  const where = {
    is_deleted: false,
  };

  // Status filtering
  if (status) {
    where.status = status;
  } else {
    where.status = {
      in: ['ACTIVE', 'RESTORATION_ESTIMATED', 'SCHEDULED', 'RESTORED'],
    };
  }

  // Outage Type filtering
  if (outageType) {
    where.outageType = outageType;
  }

  // Strict location & feeder boundary: Outage must have an explicit relationship to this area or its feeder
  const relationshipClauses = [
    {
      affectedAreas: {
        some: {
          is_deleted: false,
          OR: [
            { areaId: area.id },
            ...(area.cityId ? [{ cityId: area.cityId }] : []),
            ...(area.villageId ? [{ villageId: area.villageId }] : []),
          ],
        },
      },
    },
  ];

  if (feederIds.length > 0) {
    relationshipClauses.push({
      feederId: { in: feederIds },
    });
  }

  where.OR = relationshipClauses;

  // 3. Execute database-level count and paginated query
  const [total, outages] = await Promise.all([
    prisma.outage.count({ where }),
    prisma.outage.findMany({
      where,
      include: {
        feeder: {
          select: { id: true, name: true, feederCode: true },
        },
        affectedAreas: {
          where: { is_deleted: false },
          include: {
            area: { select: { id: true, name: true, taluka: true } },
            city: { select: { id: true, name: true } },
            village: { select: { id: true, name: true } },
          },
        },
        updates: {
          where: { is_deleted: false },
          orderBy: { publishedAt: 'desc' },
          take: 3,
        },
      },
      orderBy: [
        { actualStartAt: 'desc' },
        { scheduledStartAt: 'desc' },
        { createdAt: 'desc' },
      ],
      skip,
      take: safeLimit,
    }),
  ]);

  // 4. Retrieve verified nearby locations separately (DO NOT merge into confirmed outages)
  const nearbyLocations = await findNearbyLocations(
    area.latitude,
    area.longitude,
    taluka,
    area.id,
    parseFloat(radiusKm) || 10
  );

  // Compute outage counts for nearby locations to display in nearby summary
  const nearbyWithCounts = await Promise.all(
    nearbyLocations.map(async (nl) => {
      const activeCount = await prisma.outage.count({
        where: {
          is_deleted: false,
          status: { in: ['ACTIVE', 'RESTORATION_ESTIMATED'] },
          affectedAreas: {
            some: {
              is_deleted: false,
              areaId: nl.id,
            },
          },
        },
      });

      return {
        ...nl,
        activeOutageCount: activeCount,
        status: activeCount > 0 ? 'ACTIVE_OUTAGE' : 'NORMAL',
      };
    })
  );

  return {
    location: {
      id: area.id,
      name: area.name,
      type: area.cityId ? 'TOWN/CITY' : area.villageId ? 'VILLAGE' : 'LOCALITY',
      taluka,
      district: 'Banaskantha',
      state: 'Gujarat',
      postalCode: area.postalCode || null,
      latitude: area.latitude,
      longitude: area.longitude,
      feedersCount: feederIds.length,
    },
    outages: outages.map(serializePublicOutage),
    nearbyLocations: nearbyWithCounts,
    meta: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
}

module.exports = {
  getLocationSpecificOutages,
};
