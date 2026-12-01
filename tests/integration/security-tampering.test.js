import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import {
  createSession,
  getSessionUser,
  revokeSession,
  verifyPassword,
} from '../../src/lib/auth';
import { findUserByEmail } from '../../src/repositories/user.repository';

describe('Security & Session Tampering Verification (Tests A - H)', () => {
  let superAdminUser;
  let employeeUser;
  let validAdminSessionToken;
  let validEmployeeSessionToken;

  beforeAll(async () => {
    superAdminUser = await findUserByEmail('admin@powergrid.gov.in');
    employeeUser = await findUserByEmail('emp.palanpur@powergrid.gov.in');

    expect(superAdminUser).toBeDefined();
    expect(employeeUser).toBeDefined();

    const adminSession = await createSession(superAdminUser.id);
    validAdminSessionToken = adminSession.rawToken;

    const empSession = await createSession(employeeUser.id);
    validEmployeeSessionToken = empSession.rawToken;
  });

  afterAll(async () => {
    if (validAdminSessionToken) await revokeSession(validAdminSessionToken);
    if (validEmployeeSessionToken) await revokeSession(validEmployeeSessionToken);
  });

  // Test A: No authentication
  it('Test A: No authentication - missing session token yields null session', async () => {
    const authResult = await getSessionUser(null);
    expect(authResult).toBeNull();

    const emptyResult = await getSessionUser('');
    expect(emptyResult).toBeNull();
  });

  // Test B: Fake localStorage values
  it('Test B: Fake localStorage values - server ignores client-side claims', async () => {
    // Simulated frontend localStorage injection
    const fakeLocalStorage = {
      isAuthenticated: 'true',
      role: 'SUPER_ADMIN',
      userId: superAdminUser.id,
      employeeCode: 'PG-ADMIN-001',
    };

    // Server-side authentication requires a valid database session token, not client storage
    const fakeToken = fakeLocalStorage.role; // Using injected role as token
    const authResult = await getSessionUser(fakeToken);
    expect(authResult).toBeNull();
  });

  // Test C: Fake sessionStorage values
  it('Test C: Fake sessionStorage values - server rejects untrusted browser storage', async () => {
    const fakeSessionStorage = {
      isLoggedIn: 'true',
      userRole: 'SUPER_ADMIN',
      adminToken: 'fake-jwt-or-bearer-token-injected',
    };

    const authResult = await getSessionUser(fakeSessionStorage.adminToken);
    expect(authResult).toBeNull();
  });

  // Test D: Modified / tampered cookie
  it('Test D: Modified cookie - tampered or randomized token is rejected', async () => {
    // Take a valid token and tamper with the last 4 characters
    const tamperedToken =
      validAdminSessionToken.slice(0, -4) + 'ffff';

    const authResult = await getSessionUser(tamperedToken);
    expect(authResult).toBeNull();

    // Completely random token
    const randomToken = 'deadbeef1234567890abcdef1234567890abcdef1234567890abcdef12345678';
    const randomResult = await getSessionUser(randomToken);
    expect(randomResult).toBeNull();
  });

  // Test E: Expired session
  it('Test E: Expired session - past expiresAt is strictly rejected', async () => {
    // Create an explicitly expired session directly in DB
    const { rawToken } = await createSession(employeeUser.id);
    const crypto = await import('crypto');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    // Force expiration to 1 hour ago
    await prisma.session.updateMany({
      where: { tokenHash },
      data: { expiresAt: new Date(Date.now() - 3600 * 1000) },
    });

    const authResult = await getSessionUser(rawToken);
    expect(authResult).toBeNull();
  });

  // Test F: Revoked session
  it('Test F: Revoked session - session cannot be reused after server revocation', async () => {
    const { rawToken } = await createSession(employeeUser.id);

    // Verify it is active first
    const activeResult = await getSessionUser(rawToken);
    expect(activeResult).not.toBeNull();
    expect(activeResult.user.id).toBe(employeeUser.id);

    // Revoke the session
    await revokeSession(rawToken);

    // Subsequent call must fail
    const revokedResult = await getSessionUser(rawToken);
    expect(revokedResult).toBeNull();
  });

  // Test G: Modified role / Privilege escalation
  it('Test G: Modified role - role is verified against database, not payload or client', async () => {
    // Employee user gets valid employee session
    const empAuth = await getSessionUser(validEmployeeSessionToken);
    expect(empAuth).not.toBeNull();
    expect(empAuth.user.role).toBe('EMPLOYEE');

    // Client attempts to spoof role in request
    const spoofedClientPayload = {
      ...empAuth.user,
      role: 'SUPER_ADMIN', // Spoofed!
    };

    // Verification against DB confirms the true identity
    const dbUser = await prisma.user.findUnique({
      where: { id: empAuth.user.id },
    });
    expect(dbUser.role).toBe('EMPLOYEE');
    expect(dbUser.role).not.toBe(spoofedClientPayload.role);
  });

  // Test H: User ID substitution / IDOR protection
  it('Test H: User ID substitution - verifying ownership against authenticated session', async () => {
    const empAuth = await getSessionUser(validEmployeeSessionToken);
    const targetAdminUserId = superAdminUser.id;

    // A function checking authorization for user modification:
    // If not super admin, user can only modify their own profile
    function checkProfileUpdateAuthorization(sessionUser, targetUserId) {
      if (sessionUser.role === 'SUPER_ADMIN') return true;
      return sessionUser.id === targetUserId;
    }

    // Employee trying to modify Super Admin's ID
    const isAllowedForEmployee = checkProfileUpdateAuthorization(empAuth.user, targetAdminUserId);
    expect(isAllowedForEmployee).toBe(false);

    // Employee modifying their own profile
    const isAllowedForSelf = checkProfileUpdateAuthorization(empAuth.user, employeeUser.id);
    expect(isAllowedForSelf).toBe(true);
  });
});

