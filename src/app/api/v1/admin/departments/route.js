export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const { findDepartments } = require("../../../../../repositories/department.repository");
const { prisma } = require("../../../../../lib/prisma");
const { z } = require('zod');
const { recordAuditLog } = require("../../../../../repositories/audit.repository");

const deptSchema = z.object({
  name: z.string().min(3),
  code: z.string().min(2).max(20),
  description: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
});

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

    const depts = await findDepartments();
    return successResponse(depts, 'Departments retrieved');
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN);

    const body = await request.json();
    const validated = deptSchema.parse(body);

    const dept = await prisma.department.create({
      data: {
        ...validated,
        createdBy: reqCtx.user.id,
        updatedBy: reqCtx.user.id,
        is_deleted: false,
      },
    });

    await recordAuditLog({
      actorId: reqCtx.user.id,
      actorType: reqCtx.user.role,
      action: 'CREATE_DEPARTMENT',
      entityType: 'DEPARTMENT',
      entityId: dept.id,
      newData: validated,
      ipAddress: reqCtx.ipAddress,
      userAgent: reqCtx.userAgent,
      requestId: reqCtx.requestId,
    });

    return successResponse(dept, 'Department created successfully', 201);
  } catch (error) {
    return errorResponse(error);
  }
}
