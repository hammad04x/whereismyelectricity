export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const { findFeeders } = require("../../../../../repositories/feeder.repository");

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

    const { searchParams } = new URL(request.url);
    const departmentId =
      reqCtx.user.role === ROLES.SUPER_ADMIN
        ? searchParams.get('departmentId') || null
        : reqCtx.user.departmentId;

    const feeders = await findFeeders(departmentId);
    return successResponse(feeders, 'Feeders retrieved successfully');
  } catch (error) {
    return errorResponse(error);
  }
}
