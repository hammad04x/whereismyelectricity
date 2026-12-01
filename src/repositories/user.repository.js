const { prisma } = require('../lib/prisma');
const { activeFilter, softDeleteRecord, restoreRecord } = require('./base.repository');

const USER_SELECT_SAFE = {
  id: true,
  employeeCode: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  departmentId: true,
  isActive: true,
  isEmailVerified: true,
  lastLoginAt: true,
  createdAt: true,
  department: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  assignments: {
    where: { is_deleted: false },
    include: {
      area: {
        select: {
          id: true,
          name: true,
          code: true,
          city: { select: { id: true, name: true } },
          village: { select: { id: true, name: true } },
        },
      },
      feeder: {
        select: {
          id: true,
          name: true,
          feederCode: true,
        },
      },
    },
  },
};

async function findUserByEmail(email) {
  if (!email) return null;
  return prisma.user.findFirst({
    where: activeFilter({ email: email.toLowerCase().trim() }),
  });
}

async function findUserByEmployeeCode(employeeCode) {
  if (!employeeCode) return null;
  return prisma.user.findFirst({
    where: activeFilter({ employeeCode: employeeCode.trim() }),
  });
}

async function findUserById(id) {
  return prisma.user.findFirst({
    where: activeFilter({ id }),
    select: USER_SELECT_SAFE,
  });
}

async function findEmployees({
  departmentId = null,
  role = null,
  isActive = null,
  search = '',
  page = 1,
  limit = 20,
}) {
  const where = activeFilter();

  if (departmentId) where.departmentId = departmentId;
  if (role) where.role = role;
  if (isActive !== null && isActive !== undefined) where.isActive = isActive;

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { employeeCode: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (Math.max(1, page) - 1) * limit;

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: USER_SELECT_SAFE,
      orderBy: { createdAt: 'desc' },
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

module.exports = {
  USER_SELECT_SAFE,
  findUserByEmail,
  findUserByEmployeeCode,
  findUserById,
  findEmployees,
  softDeleteUser: (id, actorId, tx) => softDeleteRecord('user', id, actorId, tx),
  restoreUser: (id, actorId, tx) => restoreRecord('user', id, actorId, tx),
};

