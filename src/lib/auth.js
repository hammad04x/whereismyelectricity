const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { prisma } = require('./prisma');
const { UnauthorizedError } = require('./errors');

const SESSION_EXPIRY_DAYS = 7;
const COOKIE_NAME = 'pg_session_token';

function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Creates an active database session for an authenticated user.
 */
async function createSession(userId, actorId = null) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      createdBy: actorId || userId,
      updatedBy: actorId || userId,
      is_deleted: false,
    },
  });

  return { rawToken, expiresAt };
}

/**
 * Validates session token and returns active user with department and assignments.
 */
async function getSessionUser(rawToken) {
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findFirst({
    where: {
      tokenHash,
      is_deleted: false,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: {
      user: {
        include: {
          department: true,
          assignments: {
            where: { is_deleted: false },
            include: {
              area: true,
              feeder: true,
            },
          },
        },
      },
    },
  });

  if (!session || !session.user || !session.user.isActive || session.user.is_deleted) {
    return null;
  }

  // Update lastUsedAt
  await prisma.session.update({
    where: { id: session.id },
    data: { lastUsedAt: new Date(), updatedBy: session.user.id },
  });

  return {
    session,
    user: session.user,
  };
}

/**
 * Revokes a single session.
 */
async function revokeSession(rawToken, actorId = null) {
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);

  const session = await prisma.session.findFirst({
    where: { tokenHash, is_deleted: false },
  });

  if (session) {
    await prisma.session.update({
      where: { id: session.id },
      data: {
        revokedAt: new Date(),
        updatedBy: actorId || session.userId,
      },
    });
  }
}

/**
 * Revokes all active sessions for a user (e.g. upon deactivation or password change).
 */
async function revokeAllUserSessions(userId, actorId = null) {
  await prisma.session.updateMany({
    where: {
      userId,
      revokedAt: null,
      is_deleted: false,
    },
    data: {
      revokedAt: new Date(),
      updatedBy: actorId || userId,
    },
  });
}

module.exports = {
  COOKIE_NAME,
  hashPassword,
  verifyPassword,
  hashToken,
  createSession,
  getSessionUser,
  revokeSession,
  revokeAllUserSessions,
};

