export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../../../lib/permissions");
const { setEmployeeActiveStatus } = require("../../../../../../../services/employee.service");
const { z } = require('zod');

const statusSchema = z.object({
  isActive: z.boolean(),
});

export async function PATCH(request, { params }) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

    const { id } = params;
    const body = await request.json();
    const { isActive } = statusSchema.parse(body);

    const updated = await setEmployeeActiveStatus(id, isActive, reqCtx.user, reqCtx);

    return successResponse(
      updated,
      `Employee account ${isActive ? 'activated' : 'deactivated'} successfully`
    );
  } catch (error) {
    return errorResponse(error);
  }
}
