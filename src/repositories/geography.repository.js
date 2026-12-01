const { prisma } = require('../lib/prisma');
const { activeFilter, softDeleteRecord, restoreRecord } = require('./base.repository');

async function findStates() {
  return prisma.state.findMany({
    where: activeFilter(),
    orderBy: { name: 'asc' },
  });
}

async function findDistricts(stateId) {
  return prisma.district.findMany({
    where: activeFilter(stateId ? { stateId } : {}),
    orderBy: { name: 'asc' },
  });
}

async function findCities(districtId) {
  return prisma.city.findMany({
    where: activeFilter(districtId ? { districtId } : {}),
    orderBy: { name: 'asc' },
  });
}

async function findVillages(districtId) {
  return prisma.village.findMany({
    where: activeFilter(districtId ? { districtId } : {}),
    orderBy: { name: 'asc' },
  });
}

async function findAreas({
  cityId = null,
  villageId = null,
  districtId = null,
  search = '',
  limit = 100,
}) {
  const where = activeFilter();

  if (cityId) where.cityId = cityId;
  if (villageId) where.villageId = villageId;

  if (districtId) {
    where.OR = [
      { city: { districtId, is_deleted: false } },
      { village: { districtId, is_deleted: false } },
    ];
  }

  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }

  return prisma.area.findMany({
    where,
    include: {
      city: {
        include: {
          district: {
            include: { state: true },
          },
        },
      },
      village: {
        include: {
          district: {
            include: { state: true },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
    take: limit,
  });
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function findAreaById(id) {
  if (!id) return null;
  const isUuid = UUID_PATTERN.test(id);
  const where = isUuid
    ? activeFilter({ id })
    : activeFilter({ OR: [{ code: id }, { name: id }] });

  return prisma.area.findFirst({
    where,
    include: {
      city: {
        include: {
          district: {
            include: { state: true },
          },
        },
      },
      village: {
        include: {
          district: {
            include: { state: true },
          },
        },
      },
      feederAreas: {
        where: {
          is_deleted: false,
          feeder: {
            is_deleted: false,
          },
        },
        include: {
          feeder: true,
        },
      },
    },
  });
}

async function getMapLocations() {
  const areas = await prisma.area.findMany({
    where: activeFilter({
      OR: [
        { city: { district: { code: 'DIST-BAN', is_deleted: false }, is_deleted: false } },
        { village: { district: { code: 'DIST-BAN', is_deleted: false }, is_deleted: false } },
      ],
    }),
    include: {
      city: {
        include: {
          district: true,
        },
      },
      village: {
        include: {
          district: true,
        },
      },
      affectedIn: {
        where: {
          is_deleted: false,
          outage: {
            is_deleted: false,
          },
        },
        include: {
          outage: {
            select: {
              id: true,
              outageNumber: true,
              title: true,
              status: true,
              priority: true,
              outageType: true,
              reason: true,
              estimatedRestorationAt: true,
              scheduledStartAt: true,
              scheduledEndAt: true,
            },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
  });

  return areas.map((area) => {
    const parent = area.city || area.village;
    const taluka = area.taluka || parent?.taluka || 'Banaskantha';
    const type = area.cityId ? 'TOWN/CITY' : area.villageId ? 'VILLAGE' : 'LOCALITY';

    const activeOutages = [];
    const plannedOutages = [];
    const restoredOutages = [];

    for (const aff of area.affectedIn) {
      const o = aff.outage;
      if (!o) continue;

      if (['ACTIVE', 'RESTORATION_ESTIMATED'].includes(o.status)) {
        activeOutages.push(o);
      } else if (o.status === 'SCHEDULED' || o.outageType === 'PLANNED') {
        plannedOutages.push(o);
      } else if (o.status === 'RESTORED') {
        restoredOutages.push(o);
      }
    }

    let status = 'NORMAL';
    if (activeOutages.length > 0) {
      status = 'ACTIVE_OUTAGE';
    } else if (plannedOutages.length > 0) {
      status = 'PLANNED_MAINTENANCE';
    } else if (restoredOutages.length > 0) {
      status = 'RESTORED';
    }

    return {
      id: area.id,
      name: area.name,
      code: area.code,
      taluka,
      type,
      district: 'Banaskantha',
      state: 'Gujarat',
      postalCode: area.postalCode || null,
      latitude: area.latitude,
      longitude: area.longitude,
      status,
      activeOutagesCount: activeOutages.length,
      plannedOutagesCount: plannedOutages.length,
      activeOutages,
      plannedOutages,
      restoredOutages,
    };
  });
}

module.exports = {
  findStates,
  findDistricts,
  findCities,
  findVillages,
  findAreas,
  findAreaById,
  getMapLocations,
  softDeleteArea: (id, actorId, tx) => softDeleteRecord('area', id, actorId, tx),
  restoreArea: (id, actorId, tx) => restoreRecord('area', id, actorId, tx),
};

