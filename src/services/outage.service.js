const { prisma } = require('../lib/prisma');
const {
  assertUserAuthorizedForAreas,
  assertUserCanManageOutage,
} = require('../lib/permissions');
const {
  ValidationError,
  NotFoundError,
  ConflictError,
} = require('../lib/errors');
const {
  findOutages,
  findOutageById,
  createOutageWithRelations,
  getOutageStatistics,
} = require('../repositories/outage.repository');
const { recordAuditLog } = require('../repositories/audit.repository');
const { createNotification } = require('../repositories/notification.repository');

/**
 * Generates an incrementing human-readable outage number: PG-OUT-YYYY-XXXX
 */
async function generateOutageNumber(tx = prisma) {
  const year = new Date().getFullYear();
  const count = await tx.outage.count();
  const sequence = String(count + 1).padStart(4, '0');
  const candidate = `PG-OUT-${year}-${sequence}`;

  // Ensure uniqueness
  const exists = await tx.outage.findUnique({
    where: { outageNumber: candidate },
  });
  if (exists) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `PG-OUT-${year}-${sequence}-${randomSuffix}`;
  }
  return candidate;
}

/**
 * Creates and publishes a Planned Outage with atomic affected areas and updates.
 */
async function createPlannedOutage(input, user, reqCtx) {
  assertUserAuthorizedForAreas(user, input.affectedAreaIds);

  return prisma.$transaction(async (tx) => {
    const outageNumber = await generateOutageNumber(tx);
    const scheduledStart = new Date(input.scheduledStartAt);
    const scheduledEnd = new Date(input.scheduledEndAt);
    const estimatedRestoration = input.estimatedRestorationAt
      ? new Date(input.estimatedRestorationAt)
      : scheduledEnd;

    const status = input.publishImmediately ? 'SCHEDULED' : 'DRAFT';

    const outageData = {
      outageNumber,
      title: input.title,
      description: input.description || null,
      outageType: 'PLANNED',
      reason: input.reason,
      status,
      priority: input.priority || 'MEDIUM',
      departmentId: input.departmentId,
      feederId: input.feederId || null,
      scheduledStartAt: scheduledStart,
      scheduledEndAt: scheduledEnd,
      estimatedRestorationAt: estimatedRestoration,
      publishedAt: input.publishImmediately ? new Date() : null,
      createdBy: user.id,
      updatedBy: user.id,
    };

    const affectedAreaEntries = input.affectedAreaIds.map((areaId) => ({
      areaId,
      notes: input.description || 'Planned maintenance interruption',
    }));

    const initialUpdate = {
      newStatus: status,
      message:
        input.publicMessage ||
        `Scheduled maintenance planned from ${scheduledStart.toLocaleString()} to ${scheduledEnd.toLocaleString()}.`,
      newEstimatedRestorationAt: estimatedRestoration,
      updateType: 'ANNOUNCEMENT',
      publishedAt: new Date(),
    };

    const outage = await createOutageWithRelations(
      outageData,
      affectedAreaEntries,
      initialUpdate,
      tx
    );

    // Audit Log
    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: 'CREATE_PLANNED_OUTAGE',
        entityType: 'OUTAGE',
        entityId: outage.id,
        newData: { outageNumber, title: outage.title, status },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    // Internal In-App Notification
    await createNotification(
      {
        userId: user.id,
        title: 'Planned Shutdown Scheduled',
        message: `Outage ${outageNumber} (${outage.title}) has been scheduled.`,
        notificationType: 'OUTAGE_SCHEDULED',
        referenceType: 'OUTAGE',
        referenceId: outage.id,
        actorId: user.id,
      },
      tx
    );

    return outage;
  });
}

/**
 * Creates and publishes an Emergency Outage immediately.
 */
async function createEmergencyOutage(input, user, reqCtx) {
  assertUserAuthorizedForAreas(user, input.affectedAreaIds);

  return prisma.$transaction(async (tx) => {
    const outageNumber = await generateOutageNumber(tx);
    const actualStart = new Date(input.actualStartAt);
    const estimatedRestoration = new Date(input.estimatedRestorationAt);

    const outageData = {
      outageNumber,
      title: input.title,
      description: input.description || null,
      outageType: 'EMERGENCY',
      reason: input.reason,
      status: 'ACTIVE',
      priority: input.priority || 'HIGH',
      departmentId: input.departmentId,
      feederId: input.feederId || null,
      actualStartAt: actualStart,
      estimatedRestorationAt: estimatedRestoration,
      lastRestorationEstimateAt: new Date(),
      publishedAt: new Date(),
      createdBy: user.id,
      updatedBy: user.id,
    };

    const affectedAreaEntries = input.affectedAreaIds.map((areaId) => ({
      areaId,
      notes: input.description || 'Emergency power disruption',
    }));

    const initialUpdate = {
      newStatus: 'ACTIVE',
      message:
        input.publicMessage ||
        `Emergency outage reported. Repair team dispatched. Estimated restoration by ${estimatedRestoration.toLocaleString()}.`,
      newEstimatedRestorationAt: estimatedRestoration,
      updateType: 'EMERGENCY_CONFIRMED',
      publishedAt: new Date(),
    };

    const outage = await createOutageWithRelations(
      outageData,
      affectedAreaEntries,
      initialUpdate,
      tx
    );

    // Audit Log
    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: 'CREATE_EMERGENCY_OUTAGE',
        entityType: 'OUTAGE',
        entityId: outage.id,
        newData: { outageNumber, title: outage.title, status: 'ACTIVE' },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    return outage;
  });
}

/**
 * Updates Outage status or estimated restoration time.
 */
async function updateOutageStatus(id, input, user, reqCtx) {
  const existing = await findOutageById(id);
  if (!existing) {
    throw new NotFoundError('Outage not found');
  }

  assertUserCanManageOutage(user, existing);

  // Validate state transitions
  if (existing.status === 'RESTORED' && input.newStatus !== 'RESTORED') {
    throw new ConflictError(
      'Cannot silently reopen a restored outage. Please use dedicated reopening action.'
    );
  }

  return prisma.$transaction(async (tx) => {
    const previousStatus = existing.status;
    const previousEstimate = existing.estimatedRestorationAt;
    const newEstimate = input.newEstimatedRestorationAt
      ? new Date(input.newEstimatedRestorationAt)
      : previousEstimate;

    const updateData = {
      status: input.newStatus,
      version: existing.version + 1,
      updatedBy: user.id,
    };

    if (input.newEstimatedRestorationAt) {
      updateData.estimatedRestorationAt = newEstimate;
      updateData.lastRestorationEstimateAt = new Date();
    }

    const updatedOutage = await tx.outage.update({
      where: { id },
      data: updateData,
    });

    // Create OutageUpdate event
    await tx.outageUpdate.create({
      data: {
        outageId: id,
        previousStatus,
        newStatus: input.newStatus,
        message: input.message,
        previousEstimatedRestorationAt: previousEstimate,
        newEstimatedRestorationAt: newEstimate,
        updateType:
          input.newStatus === 'RESTORATION_ESTIMATED'
            ? 'ESTIMATE_UPDATED'
            : 'STATUS_UPDATE',
        publishedAt: new Date(),
        createdBy: user.id,
        updatedBy: user.id,
        is_deleted: false,
      },
    });

    // Audit Log
    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: 'UPDATE_OUTAGE_STATUS',
        entityType: 'OUTAGE',
        entityId: id,
        previousData: { status: previousStatus, estimatedRestorationAt: previousEstimate },
        newData: { status: input.newStatus, estimatedRestorationAt: newEstimate },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    return findOutageById(id, tx);
  });
}

/**
 * Marks electricity supply as restored.
 */
async function restoreOutage(id, input, user, reqCtx) {
  const existing = await findOutageById(id);
  if (!existing) {
    throw new NotFoundError('Outage not found');
  }

  assertUserCanManageOutage(user, existing);

  if (existing.status === 'RESTORED') {
    throw new ConflictError('Outage is already marked as restored.');
  }

  return prisma.$transaction(async (tx) => {
    const restorationTime = input.actualRestorationAt
      ? new Date(input.actualRestorationAt)
      : new Date();

    await tx.outage.update({
      where: { id },
      data: {
        status: 'RESTORED',
        actualRestorationAt: restorationTime,
        version: existing.version + 1,
        updatedBy: user.id,
      },
    });

    await tx.outageUpdate.create({
      data: {
        outageId: id,
        previousStatus: existing.status,
        newStatus: 'RESTORED',
        message: input.message || 'Power supply fully restored. Grid lines operational.',
        previousEstimatedRestorationAt: existing.estimatedRestorationAt,
        newEstimatedRestorationAt: existing.estimatedRestorationAt,
        updateType: 'RESTORED',
        publishedAt: new Date(),
        createdBy: user.id,
        updatedBy: user.id,
        is_deleted: false,
      },
    });

    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: 'RESTORE_OUTAGE',
        entityType: 'OUTAGE',
        entityId: id,
        previousData: { status: existing.status },
        newData: { status: 'RESTORED', actualRestorationAt: restorationTime },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    return findOutageById(id, tx);
  });
}

/**
 * Cancels a scheduled or draft outage.
 */
async function cancelOutage(id, input, user, reqCtx) {
  const existing = await findOutageById(id);
  if (!existing) {
    throw new NotFoundError('Outage not found');
  }

  assertUserCanManageOutage(user, existing);

  if (existing.status === 'RESTORED') {
    throw new ConflictError('Cannot cancel an outage that is already restored.');
  }

  return prisma.$transaction(async (tx) => {
    await tx.outage.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        version: existing.version + 1,
        updatedBy: user.id,
      },
    });

    await tx.outageUpdate.create({
      data: {
        outageId: id,
        previousStatus: existing.status,
        newStatus: 'CANCELLED',
        message: input.cancellationReason || 'Outage schedule cancelled by department.',
        updateType: 'CANCELLED',
        publishedAt: new Date(),
        createdBy: user.id,
        updatedBy: user.id,
        is_deleted: false,
      },
    });

    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: 'CANCEL_OUTAGE',
        entityType: 'OUTAGE',
        entityId: id,
        previousData: { status: existing.status },
        newData: { status: 'CANCELLED', reason: input.cancellationReason },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    return findOutageById(id, tx);
  });
}

module.exports = {
  findOutages,
  findOutageById,
  getOutageStatistics,
  createPlannedOutage,
  createEmergencyOutage,
  updateOutageStatus,
  restoreOutage,
  cancelOutage,
};

