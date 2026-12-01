export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../../../lib/permissions");
const { restoreOutageSchema } = require("../../../../../../../validators/outage.validator");
const { restoreOutage } = require("../../../../../../../services/outage.service");
const { serializeEmployeeOutage } = require("../../../../../../../serializers/outage.serializer");

export async function POST(request, { params }) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE);

    const { id } = params;
    const body = await request.json();
    const validated = restoreOutageSchema.parse(body);

    const restored = await restoreOutage(id, validated, reqCtx.user, reqCtx);

    return successResponse(
      serializeEmployeeOutage(restored),
      'Outage successfully marked as restored'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
