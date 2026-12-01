const { prisma } = require('../lib/prisma');
const { activeFilter } = require('./base.repository');

async function recordAuditLog(
  {
    actorId = null,
    actorType = 'SYSTEM',
    action,
    entityType,
    entityId = null,
    previousData = null,
    newData = null,
    ipAddress = null,
    userAgent = null,
    requestId = null,
    metadata = null,
  },
  tx = prisma
) {
  // Redact sensitive keys if present
  const redact = (data) => {
    if (!data || typeof data !== 'object') return data;
    const sanitized = { ...data };
    const sensitiveKeys = ['password', 'passwordHash', 'token', 'tokenHash', 'secret'];
    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some((s) => key.toLowerCase().includes(s))) {
        sanitized[key] = '[REDACTED]';
      }
    }
    return sanitized;
  };

  return tx.auditLog.create({
    data: {
      actorId,
      actorType,
      action,
      entityType,
      entityId,
      previousData: redact(previousData),
      newData: redact(newData),
      ipAddress,
      userAgent: userAgent ? userAgent.substring(0, 255) : null,
      requestId,
      metadata,
      createdBy: actorId,
      updatedBy: actorId,
      is_deleted: false,
    },
  });
}

async function findAuditLogs({
  actorId = null,
  action = null,
  entityType = null,
  search = '',
  startDate = null,
  endDate = null,
  page = 1,
  limit = 25,
}) {
  const where = activeFilter();

  if (actorId) where.actorId = actorId;
  if (action) where.action = action;
  if (entityType) where.entityType = entityType;

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  if (search) {
    where.OR = [
      { action: { contains: search, mode: 'insensitive' } },
      { entityType: { contains: search, mode: 'insensitive' } },
      { entityId: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (Math.max(1, page) - 1) * limit;

  const [total, items] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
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
  recordAuditLog,
  findAuditLogs,
};

