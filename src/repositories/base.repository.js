const { prisma } = require('../lib/prisma');

/**
 * Standard active-record filter helper.
 * Ensures `is_deleted: false` is unconditionally applied to normal queries.
 */
function activeFilter(where = {}) {
  return {
    ...where,
    is_deleted: false,
  };
}

/**
 * Soft deletes a record by setting is_deleted: true, deletedAt, and deletedBy.
 */
async function softDeleteRecord(modelName, id, actorId, tx = prisma) {
  return tx[modelName].update({
    where: { id },
    data: {
      is_deleted: true,
      deletedAt: new Date(),
      deletedBy: actorId || null,
      updatedBy: actorId || null,
    },
  });
}

/**
 * Restores a soft-deleted record by clearing deletedAt/deletedBy and setting is_deleted: false.
 */
async function restoreRecord(modelName, id, actorId, tx = prisma) {
  return tx[modelName].update({
    where: { id },
    data: {
      is_deleted: false,
      deletedAt: null,
      deletedBy: null,
      updatedBy: actorId || null,
    },
  });
}

module.exports = {
  activeFilter,
  softDeleteRecord,
  restoreRecord,
};

