const { prisma } = require('../lib/prisma');
const { activeFilter, softDeleteRecord, restoreRecord } = require('./base.repository');

const DEFAULT_INCLUDE = {
  department: {
    select: {
      id: true,
      name: true,
      code: true,
      contactPhone: true,
      contactEmail: true,
    },
  },
  feeder: {
    select: {
      id: true,
      name: true,
      feederCode: true,
    },
  },
  affectedAreas: {
    where: { is_deleted: false },
    include: {
      area: {
        select: {
          id: true,
          name: true,
          code: true,
          postalCode: true,
          latitude: true,
          longitude: true,
          city: { select: { id: true, name: true } },
          village: { select: { id: true, name: true } },
        },
      },
      city: { select: { id: true, name: true } },
      village: { select: { id: true, name: true } },
    },
  },
  updates: {
    where: { is_deleted: false },
    orderBy: { publishedAt: 'desc' },
  },
};

async function findOutages({
  search = '',
  status = null,
  outageType = null,
  priority = null,
  departmentId = null,
  areaId = null,
  cityId = null,
  villageId = null,
  page = 1,
  limit = 10,
  sortBy = 'createdAt',
  sortOrder = 'desc',
}) {
  const where = activeFilter();

  if (status) {
    where.status = status;
  }

  if (outageType) {
    where.outageType = outageType;
  }

  if (priority) {
    where.priority = priority;
  }

  if (departmentId) {
    where.departmentId = departmentId;
  }

  if (areaId || cityId || villageId) {
    where.affectedAreas = {
      some: {
        is_deleted: false,
        ...(areaId ? { areaId } : {}),
        ...(cityId ? { cityId } : {}),
        ...(villageId ? { villageId } : {}),
      },
    };
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { outageNumber: { contains: search, mode: 'insensitive' } },
      { reason: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (Math.max(1, page) - 1) * limit;

  const [total, items] = await Promise.all([
    prisma.outage.count({ where }),
    prisma.outage.findMany({
      where,
      include: DEFAULT_INCLUDE,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
  ]);

  return {
    items,
    total,
    page: Math.max(1, page),
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function findOutageById(id, tx = prisma) {
  if (!id) return null;
  // If not a UUID, attempt lookup by outageNumber (e.g. PG-OUT-2026-0001 or OUT-BK-2026-001)
  if (!UUID_PATTERN.test(id)) {
    return findOutageByNumber(id, tx);
  }
  return tx.outage.findFirst({
    where: activeFilter({ id }),
    include: DEFAULT_INCLUDE,
  });
}

async function findOutageByNumber(outageNumber, tx = prisma) {
  return tx.outage.findFirst({
    where: activeFilter({ outageNumber }),
    include: DEFAULT_INCLUDE,
  });
}

async function getOutageStatistics() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    activeCount,
    scheduledUpcomingCount,
    restoredTodayCount,
    emergencyCount,
    totalCount,
    affectedAreasCount,
  ] = await Promise.all([
    prisma.outage.count({
      where: activeFilter({
        status: { in: ['ACTIVE', 'RESTORATION_ESTIMATED'] },
      }),
    }),
    prisma.outage.count({
      where: activeFilter({
        status: 'SCHEDULED',
        scheduledStartAt: { gte: now },
      }),
    }),
    prisma.outage.count({
      where: activeFilter({
        status: 'RESTORED',
        actualRestorationAt: { gte: startOfDay },
      }),
    }),
    prisma.outage.count({
      where: activeFilter({
        outageType: 'EMERGENCY',
        status: { in: ['ACTIVE', 'RESTORATION_ESTIMATED'] },
      }),
    }),
    prisma.outage.count({
      where: activeFilter(),
    }),
    prisma.outageAffectedArea.count({
      where: {
        is_deleted: false,
        outage: {
          is_deleted: false,
          status: { in: ['ACTIVE', 'RESTORATION_ESTIMATED', 'SCHEDULED'] },
        },
      },
    }),
  ]);

  return {
    activeOutages: activeCount,
    upcomingShutdowns: scheduledUpcomingCount,
    restoredToday: restoredTodayCount,
    emergencyOutages: emergencyCount,
    totalOutages: totalCount,
    affectedAreasCount,
  };
}

async function createOutageWithRelations(outageData, affectedAreaEntries, initialUpdate, tx) {
  const outage = await tx.outage.create({
    data: {
      ...outageData,
      is_deleted: false,
    },
  });

  if (affectedAreaEntries && affectedAreaEntries.length > 0) {
    await tx.outageAffectedArea.createMany({
      data: affectedAreaEntries.map((entry) => ({
        ...entry,
        outageId: outage.id,
        createdBy: outageData.createdBy,
        updatedBy: outageData.updatedBy,
        is_deleted: false,
      })),
    });
  }

  if (initialUpdate) {
    await tx.outageUpdate.create({
      data: {
        ...initialUpdate,
        outageId: outage.id,
        createdBy: outageData.createdBy,
        updatedBy: outageData.updatedBy,
        is_deleted: false,
      },
    });
  }

  return findOutageById(outage.id, tx);
}

module.exports = {
  findOutages,
  findOutageById,
  findOutageByNumber,
  getOutageStatistics,
  createOutageWithRelations,
  softDeleteOutage: (id, actorId, tx) => softDeleteRecord('outage', id, actorId, tx),
  restoreOutage: (id, actorId, tx) => restoreRecord('outage', id, actorId, tx),
};

