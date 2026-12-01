export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const { findDeletedRecords } = require("../../../../../repositories/recovery.repository");

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN);

    const { searchParams } = new URL(request.url);
    const model = searchParams.get('model') || 'outage';

    const items = await findDeletedRecords(model);
    return successResponse(items, `Deleted records for ${model} retrieved`);
  } catch (error) {
    return errorResponse(error);
  }
}
