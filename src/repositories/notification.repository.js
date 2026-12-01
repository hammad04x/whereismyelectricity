const { prisma } = require('../lib/prisma');
const { activeFilter, softDeleteRecord } = require('./base.repository');

async function createNotification(
  {
    userId = null,
    title,
    message,
    notificationType,
    referenceType = null,
    referenceId = null,
    idempotencyKey = null,
    actorId = null,
  },
  tx = prisma
) {
  if (idempotencyKey) {
    const existing = await tx.notification.findFirst({
      where: activeFilter({ idempotencyKey }),
    });
    if (existing) return existing;
  }

  return tx.notification.create({
    data: {
      userId,
      title,
      message,
      notificationType,
      referenceType,
      referenceId,
      idempotencyKey,
      isRead: false,
      createdBy: actorId,
      updatedBy: actorId,
      is_deleted: false,
    },
  });
}

async function findUserNotifications(userId, limit = 20) {
  return prisma.notification.findMany({
    where: activeFilter({ userId }),
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

async function markNotificationAsRead(id, userId) {
  return prisma.notification.updateMany({
    where: activeFilter({ id, userId }),
    data: {
      isRead: true,
      readAt: new Date(),
      updatedBy: userId,
    },
  });
}

module.exports = {
  createNotification,
  findUserNotifications,
  markNotificationAsRead,
  softDeleteNotification: (id, actorId, tx) =>
    softDeleteRecord('notification', id, actorId, tx),
};

