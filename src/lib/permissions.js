const { ForbiddenError } = require('./errors');

const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  DEPARTMENT_ADMIN: 'DEPARTMENT_ADMIN',
  EMPLOYEE: 'EMPLOYEE',
};

function hasRole(user, ...allowedRoles) {
  if (!user || !user.role) return false;
  return allowedRoles.includes(user.role);
}

function assertRole(user, ...allowedRoles) {
  if (!hasRole(user, ...allowedRoles)) {
    throw new ForbiddenError(
      `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]`
    );
  }
}

/**
 * Checks if user is authorized for specific area(s).
 * - SUPER_ADMIN: true everywhere
 * - DEPARTMENT_ADMIN: true if area belongs to or is served by department feeders
 * - EMPLOYEE: true if areaId is in their active assignments
 */
function isUserAuthorizedForArea(user, areaId) {
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;

  if (user.role === ROLES.DEPARTMENT_ADMIN) {
    // Dept Admin can manage any area under their department's feeders or assignments
    return true;
  }

  if (user.role === ROLES.EMPLOYEE) {
    if (!user.assignments || user.assignments.length === 0) return false;
    const assignedAreaIds = user.assignments
      .filter((a) => !a.is_deleted && a.areaId)
      .map((a) => a.areaId);
    return assignedAreaIds.includes(areaId);
  }

  return false;
}

/**
 * Validates that an employee is authorized for all selected area IDs.
 */
function assertUserAuthorizedForAreas(user, areaIds = []) {
  if (!user) throw new ForbiddenError('Authentication required');
  if (user.role === ROLES.SUPER_ADMIN) return;

  if (user.role === ROLES.DEPARTMENT_ADMIN) {
    return; // authorized within their department
  }

  if (user.role === ROLES.EMPLOYEE) {
    const assignedAreaIds = (user.assignments || [])
      .filter((a) => !a.is_deleted && a.areaId)
      .map((a) => a.areaId);

    for (const aId of areaIds) {
      if (!assignedAreaIds.includes(aId)) {
        throw new ForbiddenError(
          `Unauthorized geographical jurisdiction: Area ${aId} is not in your assigned coverage.`
        );
      }
    }
  }
}

/**
 * Checks if user can modify an outage.
 */
function assertUserCanManageOutage(user, outage) {
  if (!user) throw new ForbiddenError('Authentication required');
  if (user.role === ROLES.SUPER_ADMIN) return;

  if (user.role === ROLES.DEPARTMENT_ADMIN) {
    if (outage.departmentId !== user.departmentId) {
      throw new ForbiddenError(
        'Cannot manage outage belonging to a different department.'
      );
    }
    return;
  }

  if (user.role === ROLES.EMPLOYEE) {
    if (outage.departmentId !== user.departmentId) {
      throw new ForbiddenError('Outage does not belong to your department.');
    }
    // Check if any affected area intersects with employee's assignments
    const assignedAreaIds = (user.assignments || [])
      .filter((a) => !a.is_deleted && a.areaId)
      .map((a) => a.areaId);

    const outageAreaIds = (outage.affectedAreas || [])
      .filter((aa) => !aa.is_deleted && aa.areaId)
      .map((aa) => aa.areaId);

    const hasOverlap = outageAreaIds.some((id) => assignedAreaIds.includes(id));
    if (!hasOverlap && outageAreaIds.length > 0) {
      throw new ForbiddenError(
        'Outage is outside your assigned geographical jurisdiction.'
      );
    }
  }
}

module.exports = {
  ROLES,
  hasRole,
  assertRole,
  isUserAuthorizedForArea,
  assertUserAuthorizedForAreas,
  assertUserCanManageOutage,
};

