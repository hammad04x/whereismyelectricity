export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../../../lib/permissions");
const { cancelOutageSchema } = require("../../../../../../../validators/outage.validator");
const { cancelOutage } = require("../../../../../../../services/outage.service");
const { serializeEmployeeOutage } = require("../../../../../../../serializers/outage.serializer");

export async function POST(request, { params }) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE);

    const { id } = params;
    const body = await request.json();
    const validated = cancelOutageSchema.parse(body);

    const cancelled = await cancelOutage(id, validated, reqCtx.user, reqCtx);

    return successResponse(
      serializeEmployeeOutage(cancelled),
      'Outage successfully cancelled'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
