export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../../../lib/permissions");
const { updateOutageStatusSchema } = require("../../../../../../../validators/outage.validator");
const { updateOutageStatus } = require("../../../../../../../services/outage.service");
const { serializeEmployeeOutage } = require("../../../../../../../serializers/outage.serializer");

export async function POST(request, { params }) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE);

    const { id } = params;
    const body = await request.json();
    const validated = updateOutageStatusSchema.parse(body);

    const updated = await updateOutageStatus(id, validated, reqCtx.user, reqCtx);

    return successResponse(
      serializeEmployeeOutage(updated),
      'Outage status and restoration estimate updated'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
