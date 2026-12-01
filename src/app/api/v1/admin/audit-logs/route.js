export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const { findAuditLogs } = require("../../../../../repositories/audit.repository");

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN);

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const actorId = searchParams.get('actorId') || null;
    const action = searchParams.get('action') || null;
    const entityType = searchParams.get('entityType') || null;
    const startDate = searchParams.get('startDate') || null;
    const endDate = searchParams.get('endDate') || null;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '25', 10), 100);

    const result = await findAuditLogs({
      search,
      actorId,
      action,
      entityType,
      startDate,
      endDate,
      page,
      limit,
    });

    return successResponse(result.items, 'Audit logs retrieved', 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
