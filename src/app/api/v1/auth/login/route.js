export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { loginSchema } = require("../../../../../validators/auth.validator");
const { findUserByEmail, findUserByEmployeeCode } = require("../../../../../repositories/user.repository");
const { verifyPassword, createSession, COOKIE_NAME } = require("../../../../../lib/auth");
const { recordAuditLog } = require("../../../../../repositories/audit.repository");
const { checkRateLimit } = require("../../../../../lib/rate-limit");
const { serializeAuthUser } = require("../../../../../serializers/user.serializer");
const { UnauthorizedError, RateLimitError } = require("../../../../../lib/errors");
const { getRequestContext } = require("../../../../../lib/request-context");

export async function POST(request) {
  try {
    const reqCtx = await getRequestContext(request);

    // Rate Limiting: 10 attempts per minute per IP
    const rateCheck = checkRateLimit(`login:${reqCtx.ipAddress}`, 10, 60000);
    if (!rateCheck.allowed) {
      throw new RateLimitError('Too many login attempts. Please wait a minute and try again.');
    }

    const body = await request.json();
    const validated = loginSchema.parse(body);

    const identifier = validated.identifier.trim();
    let user = null;

    if (identifier.includes('@')) {
      user = await findUserByEmail(identifier);
    } else {
      user = await findUserByEmployeeCode(identifier);
      if (!user) {
        user = await findUserByEmail(identifier);
      }
    }

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid email/employee code or password.');
    }

    const isValid = await verifyPassword(validated.password, user.passwordHash);
    if (!isValid) {
      // Record failed login audit attempt
      await recordAuditLog({
        actorId: user.id,
        actorType: 'ANONYMOUS',
        action: 'LOGIN_FAILED',
        entityType: 'AUTH',
        entityId: user.id,
        ipAddress: reqCtx.ipAddress,
        userAgent: reqCtx.userAgent,
        requestId: reqCtx.requestId,
      });
      throw new UnauthorizedError('Invalid email/employee code or password.');
    }

    // Create session
    const { rawToken, expiresAt } = await createSession(user.id);

    // Record successful login audit
    await recordAuditLog({
      actorId: user.id,
      actorType: user.role,
      action: 'LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: user.id,
      ipAddress: reqCtx.ipAddress,
      userAgent: reqCtx.userAgent,
      requestId: reqCtx.requestId,
    });

    const response = successResponse(
      {
        user: serializeAuthUser(user),
      },
      'Login successful'
    );

    // Set secure HttpOnly cookie
    response.cookies.set({
      name: COOKIE_NAME,
      value: rawToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
