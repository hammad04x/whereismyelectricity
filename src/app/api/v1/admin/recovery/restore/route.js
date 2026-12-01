export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../../lib/permissions");
const { restoreDeletedRecord } = require("../../../../../../repositories/recovery.repository");
const { recordAuditLog } = require("../../../../../../repositories/audit.repository");
const { z } = require('zod');

const restoreSchema = z.object({
  model: z.string(),
  id: z.string().uuid(),
});

export async function POST(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN);

    const body = await request.json();
    const { model, id } = restoreSchema.parse(body);

    const restored = await restoreDeletedRecord(model, id, reqCtx.user.id);

    await recordAuditLog({
      actorId: reqCtx.user.id,
      actorType: reqCtx.user.role,
      action: 'RESTORE_RECORD',
      entityType: model.toUpperCase(),
      entityId: id,
      newData: { model, id, restored: true },
      ipAddress: reqCtx.ipAddress,
      userAgent: reqCtx.userAgent,
      requestId: reqCtx.requestId,
    });

    return successResponse(restored, `Record ${id} in ${model} restored successfully`);
  } catch (error) {
    return errorResponse(error);
  }
}
