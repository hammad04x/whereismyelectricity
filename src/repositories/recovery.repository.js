const { prisma } = require('../lib/prisma');
const { restoreRecord } = require('./base.repository');

async function findDeletedRecords(modelName, limit = 50) {
  const allowedModels = ['outage', 'user', 'department', 'area', 'feeder'];
  if (!allowedModels.includes(modelName.toLowerCase())) {
    throw new Error(`Model ${modelName} is not eligible for recovery inspection`);
  }

  const modelKey = modelName.toLowerCase();
  return prisma[modelKey].findMany({
    where: { is_deleted: true },
    orderBy: { deletedAt: 'desc' },
    take: limit,
  });
}

async function restoreDeletedRecord(modelName, id, actorId, tx = prisma) {
  const allowedModels = ['outage', 'user', 'department', 'area', 'feeder'];
  if (!allowedModels.includes(modelName.toLowerCase())) {
    throw new Error(`Model ${modelName} is not eligible for restoration`);
  }

  const modelKey = modelName.toLowerCase();
  return restoreRecord(modelKey, id, actorId, tx);
}

module.exports = {
  findDeletedRecords,
  restoreDeletedRecord,
};

