export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const { prisma } = require("../../../../../lib/prisma");
const { activeFilter } = require("../../../../../repositories/base.repository");

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

    const isSuper = reqCtx.user.role === ROLES.SUPER_ADMIN;
    const deptScope = isSuper ? {} : { departmentId: reqCtx.user.departmentId };

    const [
      totalEmployees,
      activeEmployees,
      totalDepartments,
      activeOutages,
      plannedOutages,
      emergencyOutages,
      restoredOutages,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.user.count({
        where: activeFilter(deptScope),
      }),
      prisma.user.count({
        where: activeFilter({ ...deptScope, isActive: true }),
      }),
      prisma.department.count({
        where: activeFilter(),
      }),
      prisma.outage.count({
        where: activeFilter({
          ...deptScope,
          status: { in: ['ACTIVE', 'RESTORATION_ESTIMATED'] },
        }),
      }),
      prisma.outage.count({
        where: activeFilter({
          ...deptScope,
          outageType: 'PLANNED',
          status: 'SCHEDULED',
        }),
      }),
      prisma.outage.count({
        where: activeFilter({
          ...deptScope,
          outageType: 'EMERGENCY',
          status: { in: ['ACTIVE', 'RESTORATION_ESTIMATED'] },
        }),
      }),
      prisma.outage.count({
        where: activeFilter({
          ...deptScope,
          status: 'RESTORED',
        }),
      }),
      isSuper
        ? prisma.auditLog.findMany({
            where: activeFilter(),
            orderBy: { createdAt: 'desc' },
            take: 5,
          })
        : [],
    ]);

    return successResponse(
      {
        totalEmployees,
        activeEmployees,
        totalDepartments,
        activeOutages,
        plannedOutages,
        emergencyOutages,
        restoredOutages,
        recentAuditLogs,
      },
      'Admin dashboard statistics loaded'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
