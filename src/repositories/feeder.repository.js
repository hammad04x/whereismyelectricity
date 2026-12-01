const { prisma } = require('../lib/prisma');
const { activeFilter, softDeleteRecord, restoreRecord } = require('./base.repository');

async function findFeeders(departmentId = null) {
  const where = activeFilter(departmentId ? { departmentId } : {});
  return prisma.feeder.findMany({
    where,
    include: {
      department: { select: { id: true, name: true, code: true } },
      feederAreas: {
        where: { is_deleted: false },
        include: {
          area: { select: { id: true, name: true, code: true } },
        },
      },
    },
    orderBy: { name: 'asc' },
  });
}

async function findFeederById(id) {
  return prisma.feeder.findFirst({
    where: activeFilter({ id }),
    include: {
      department: true,
      feederAreas: {
        where: { is_deleted: false },
        include: { area: true },
      },
    },
  });
}

module.exports = {
  findFeeders,
  findFeederById,
  softDeleteFeeder: (id, actorId, tx) => softDeleteRecord('feeder', id, actorId, tx),
  restoreFeeder: (id, actorId, tx) => restoreRecord('feeder', id, actorId, tx),
};

