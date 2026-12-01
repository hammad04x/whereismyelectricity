/**
 * Serializes an outage object for public consumption.
 * Excludes internal IDs, employee IDs, audit metadata, and sensitive notes.
 */
function serializePublicOutage(outage) {
  if (!outage) return null;

  return {
    id: outage.id,
    outageNumber: outage.outageNumber,
    title: outage.title,
    description: outage.description,
    outageType: outage.outageType,
    reason: outage.reason,
    status: outage.status,
    priority: outage.priority,
    scheduledStartAt: outage.scheduledStartAt,
    scheduledEndAt: outage.scheduledEndAt,
    actualStartAt: outage.actualStartAt,
    actualRestorationAt: outage.actualRestorationAt,
    estimatedRestorationAt: outage.estimatedRestorationAt,
    lastRestorationEstimateAt: outage.lastRestorationEstimateAt,
    publishedAt: outage.publishedAt,
    department: outage.department
      ? {
          name: outage.department.name,
          code: outage.department.code,
          contactPhone: outage.department.contactPhone,
        }
      : null,
    feeder: outage.feeder
      ? {
          name: outage.feeder.name,
          feederCode: outage.feeder.feederCode,
        }
      : null,
    affectedAreas: (outage.affectedAreas || []).map((aa) => ({
      areaId: aa.area?.id || aa.areaId,
      areaName: aa.area?.name,
      cityName: aa.area?.city?.name || aa.city?.name,
      villageName: aa.area?.village?.name || aa.village?.name,
      postalCode: aa.area?.postalCode,
      latitude: aa.area?.latitude,
      longitude: aa.area?.longitude,
      notes: aa.notes,
    })),
    updates: (outage.updates || []).map((u) => ({
      id: u.id,
      previousStatus: u.previousStatus,
      newStatus: u.newStatus,
      message: u.message,
      previousEstimatedRestorationAt: u.previousEstimatedRestorationAt,
      newEstimatedRestorationAt: u.newEstimatedRestorationAt,
      updateType: u.updateType,
      publishedAt: u.publishedAt,
    })),
  };
}

/**
 * Serializes an outage for employee portal.
 */
function serializeEmployeeOutage(outage) {
  if (!outage) return null;
  const pub = serializePublicOutage(outage);
  return {
    ...pub,
    departmentId: outage.departmentId,
    feederId: outage.feederId,
    version: outage.version,
    createdAt: outage.createdAt,
    updatedAt: outage.updatedAt,
  };
}

/**
 * Serializes an outage for administrative dashboard.
 */
function serializeAdminOutage(outage) {
  if (!outage) return null;
  return {
    ...serializeEmployeeOutage(outage),
    createdBy: outage.createdBy,
    updatedBy: outage.updatedBy,
  };
}

module.exports = {
  serializePublicOutage,
  serializeEmployeeOutage,
  serializeAdminOutage,
};

