const { prisma } = require('../lib/prisma');
const { activeFilter, softDeleteRecord, restoreRecord } = require('./base.repository');

async function findDepartments() {
  return prisma.department.findMany({
    where: activeFilter(),
    orderBy: { name: 'asc' },
  });
}

async function findDepartmentById(id) {
  return prisma.department.findFirst({
    where: activeFilter({ id }),
    include: {
      feeders: { where: { is_deleted: false } },
      users: {
        where: { is_deleted: false },
        select: { id: true, fullName: true, email: true, role: true },
      },
    },
  });
}

module.exports = {
  findDepartments,
  findDepartmentById,
  softDeleteDepartment: (id, actorId, tx) => softDeleteRecord('department', id, actorId, tx),
  restoreDepartment: (id, actorId, tx) => restoreRecord('department', id, actorId, tx),
};

