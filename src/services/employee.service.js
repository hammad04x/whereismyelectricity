const { prisma } = require('../lib/prisma');
const { hashPassword, revokeAllUserSessions } = require('../lib/auth');
const { assertRole, ROLES } = require('../lib/permissions');
const {
  ValidationError,
  NotFoundError,
  ConflictError,
  ForbiddenError,
} = require('../lib/errors');
const {
  findEmployees,
  findUserById,
  findUserByEmail,
  findUserByEmployeeCode,
} = require('../repositories/user.repository');
const { recordAuditLog } = require('../repositories/audit.repository');

async function createEmployee(input, user, reqCtx) {
  assertRole(user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

  // If DEPARTMENT_ADMIN, can only create for their own department and cannot create admins
  if (user.role === ROLES.DEPARTMENT_ADMIN) {
    if (input.departmentId !== user.departmentId) {
      throw new ForbiddenError('Cannot create an employee for another department.');
    }
    if (input.role !== ROLES.EMPLOYEE) {
      throw new ForbiddenError('Department administrators can only create EMPLOYEE accounts.');
    }
  }

  // Check unique email
  const existingEmail = await findUserByEmail(input.email);
  if (existingEmail) {
    throw new ConflictError('A user with this email already exists.');
  }

  // Check unique employee code
  const existingCode = await findUserByEmployeeCode(input.employeeCode);
  if (existingCode) {
    throw new ConflictError('A user with this employee code already exists.');
  }

  const passwordHash = await hashPassword(input.password);

  return prisma.$transaction(async (tx) => {
    const newEmployee = await tx.user.create({
      data: {
        fullName: input.fullName,
        email: input.email.toLowerCase().trim(),
        employeeCode: input.employeeCode.trim(),
        phone: input.phone,
        passwordHash,
        role: input.role,
        departmentId: input.departmentId,
        isActive: true,
        isEmailVerified: true,
        createdBy: user.id,
        updatedBy: user.id,
        is_deleted: false,
      },
    });

    // Create assignments if provided
    if (input.assignedAreaIds && input.assignedAreaIds.length > 0) {
      await tx.employeeAreaAssignment.createMany({
        data: input.assignedAreaIds.map((areaId) => ({
          userId: newEmployee.id,
          areaId,
          feederId: input.feederId || null,
          departmentId: input.departmentId,
          createdBy: user.id,
          updatedBy: user.id,
          is_deleted: false,
        })),
      });
    }

    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: 'CREATE_EMPLOYEE',
        entityType: 'USER',
        entityId: newEmployee.id,
        newData: {
          fullName: newEmployee.fullName,
          email: newEmployee.email,
          role: newEmployee.role,
          departmentId: newEmployee.departmentId,
        },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    return findUserById(newEmployee.id, tx);
  });
}

async function setEmployeeActiveStatus(id, isActive, user, reqCtx) {
  assertRole(user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

  const target = await findUserById(id);
  if (!target) {
    throw new NotFoundError('Employee not found');
  }

  if (target.id === user.id) {
    throw new ConflictError('Cannot alter your own active status.');
  }

  if (user.role === ROLES.DEPARTMENT_ADMIN && target.departmentId !== user.departmentId) {
    throw new ForbiddenError('Cannot modify employee in another department.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id },
      data: {
        isActive,
        updatedBy: user.id,
      },
    });

    if (!isActive) {
      // Revoke all sessions upon deactivation
      await revokeAllUserSessions(id, user.id);
    }

    await recordAuditLog(
      {
        actorId: user.id,
        actorType: user.role,
        action: isActive ? 'ACTIVATE_EMPLOYEE' : 'DEACTIVATE_EMPLOYEE',
        entityType: 'USER',
        entityId: id,
        previousData: { isActive: target.isActive },
        newData: { isActive },
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      },
      tx
    );

    return findUserById(id, tx);
  });
}

module.exports = {
  findEmployees,
  createEmployee,
  setEmployeeActiveStatus,
};

