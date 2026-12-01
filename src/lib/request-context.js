const { cookies, headers } = require('next/headers');
const crypto = require('crypto');
const { getSessionUser, COOKIE_NAME } = require('./auth');
const { UnauthorizedError } = require('./errors');

async function getRequestContext(req = null) {
  const reqHeaders = headers();
  const requestId = reqHeaders.get('x-request-id') || crypto.randomUUID();
  const userAgent = reqHeaders.get('user-agent') || 'unknown';
  const ipAddress =
    reqHeaders.get('x-forwarded-for')?.split(',')[0].trim() ||
    reqHeaders.get('x-real-ip') ||
    '127.0.0.1';

  const cookieStore = cookies();
  const sessionToken = cookieStore.get(COOKIE_NAME)?.value;

  let authData = null;
  if (sessionToken) {
    authData = await getSessionUser(sessionToken);
  }

  return {
    requestId,
    userAgent,
    ipAddress,
    sessionToken,
    user: authData ? authData.user : null,
    session: authData ? authData.session : null,
  };
}

async function requireAuthContext(req = null) {
  const ctx = await getRequestContext(req);
  if (!ctx.user) {
    throw new UnauthorizedError('Authentication required to access this resource');
  }
  return ctx;
}

module.exports = {
  getRequestContext,
  requireAuthContext,
};

