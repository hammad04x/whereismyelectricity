export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../../lib/permissions");
const { findOutageById } = require("../../../../../../repositories/outage.repository");
const { serializeEmployeeOutage } = require("../../../../../../serializers/outage.serializer");
const { NotFoundError, ForbiddenError } = require("../../../../../../lib/errors");

export async function GET(request, { params }) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE);

    const { id } = params;
    const outage = await findOutageById(id);

    if (!outage) {
      throw new NotFoundError('Outage not found');
    }

    if (
      reqCtx.user.role !== ROLES.SUPER_ADMIN &&
      outage.departmentId !== reqCtx.user.departmentId
    ) {
      throw new ForbiddenError('Unauthorized: Outage belongs to another department');
    }

    return successResponse(serializeEmployeeOutage(outage), 'Outage details loaded');
  } catch (error) {
    return errorResponse(error);
  }
}
