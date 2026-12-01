export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { revokeSession, COOKIE_NAME } = require("../../../../../lib/auth");
const { getRequestContext } = require("../../../../../lib/request-context");
const { recordAuditLog } = require("../../../../../repositories/audit.repository");

export async function POST(request) {
  try {
    const reqCtx = await getRequestContext(request);

    if (reqCtx.sessionToken) {
      await revokeSession(reqCtx.sessionToken, reqCtx.user?.id);
    }

    if (reqCtx.user) {
      await recordAuditLog({
        actorId: reqCtx.user.id,
        actorType: reqCtx.user.role,
        action: 'LOGOUT',
        entityType: 'AUTH',
        entityId: reqCtx.user.id,
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      });
    }

    const response = successResponse(null, 'Logged out successfully');

    response.cookies.set({
      name: COOKIE_NAME,
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
