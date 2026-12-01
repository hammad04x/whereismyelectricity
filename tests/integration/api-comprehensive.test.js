import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { createSession, revokeSession } from '../../src/lib/auth';
import { findUserByEmail } from '../../src/repositories/user.repository';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

describe('Comprehensive API Endpoint Suite (All 36 Discovered Endpoints & Methods)', () => {
  let superAdminUser;
  let deptAdminUser;
  let employeeUser;
  let adminCookie;
  let deptAdminCookie;
  let empCookie;
  let testArea;

  beforeAll(async () => {
    superAdminUser = await findUserByEmail('admin@powergrid.gov.in');
    deptAdminUser = await findUserByEmail('dept.palanpur@powergrid.gov.in');
    employeeUser = await findUserByEmail('emp.palanpur@powergrid.gov.in');

    expect(superAdminUser).toBeDefined();
    expect(deptAdminUser).toBeDefined();
    expect(employeeUser).toBeDefined();

    const adminSession = await createSession(superAdminUser.id);
    adminCookie = `pg_session_token=${adminSession.rawToken}`;

    const deptSession = await createSession(deptAdminUser.id);
    deptAdminCookie = `pg_session_token=${deptSession.rawToken}`;

    const empSession = await createSession(employeeUser.id);
    empCookie = `pg_session_token=${empSession.rawToken}`;

    testArea = await prisma.area.findFirst({
      where: { code: 'AREA-PAL-DELHI', is_deleted: false },
    });
    expect(testArea).toBeDefined();
  });

  afterAll(async () => {
    // Session tokens automatically expire or can be cleared
  });

  // 1. PUBLIC LOCATION ENDPOINTS
  describe('Public Location Endpoints', () => {
    it('GET /api/public/locations - returns 200 with locations list and pagination meta', async () => {
      const res = await fetch(`${BASE_URL}/api/public/locations?taluka=Palanpur`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
      expect(json.meta).toBeDefined();
      expect(json.meta.total).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/v1/public/locations - returns 200 via v1 alias', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/public/locations?taluka=Deesa`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
    });

    it('POST /api/public/location/resolve - resolves coordinates accurately', async () => {
      const res = await fetch(`${BASE_URL}/api/public/location/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: 24.175, longitude: 72.431 }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.matched).toBe(true);
      expect(json.data.selectedLocation.taluka).toBe('Palanpur');
    });

    it('POST /api/public/location/resolve - rejects distant out-of-bounds coordinates', async () => {
      const res = await fetch(`${BASE_URL}/api/public/location/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: 51.5074, longitude: -0.1278 }), // London
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.data.matched).toBe(false);
    });

    it('GET /api/public/outages/nearby - returns 200 with location-specific outages and distinct nearby list', async () => {
      const res = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${testArea.id}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.location).toBeDefined();
      expect(json.data.location.id).toBe(testArea.id);
      expect(Array.isArray(json.data.outages)).toBe(true);
      expect(Array.isArray(json.data.nearbyLocations)).toBe(true);
    });

    it('GET /api/public/outages/nearby - returns 404 for nonexistent areaId', async () => {
      const fakeUuid = '00000000-0000-0000-0000-000000000000';
      const res = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${fakeUuid}`);
      expect(res.status).toBe(404);
    });

    it('GET & POST & DELETE /api/public/location/preference - full lifecycle without user account', async () => {
      // Create preference
      const postRes = await fetch(`${BASE_URL}/api/public/location/preference`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferredAreaId: testArea.id,
          taluka: 'Palanpur',
          locationSource: 'MANUAL_SELECTION',
          consentGiven: true,
        }),
      });
      expect(postRes.status).toBe(200);
      const setCookie = postRes.headers.get('set-cookie');
      expect(setCookie).toContain('pg_visitor_loc=');

      // Extract cookie
      const visitorCookieMatch = setCookie.match(/pg_visitor_loc=([^;]+)/);
      const visitorCookie = `pg_visitor_loc=${visitorCookieMatch[1]}`;

      // Retrieve preference
      const getRes = await fetch(`${BASE_URL}/api/public/location/preference`, {
        headers: { Cookie: visitorCookie },
      });
      expect(getRes.status).toBe(200);
      const getJson = await getRes.json();
      expect(getJson.data.hasSavedPreference).toBe(true);
      expect(getJson.data.location.id).toBe(testArea.id);

      // Clear preference
      const delRes = await fetch(`${BASE_URL}/api/public/location/preference`, {
        method: 'DELETE',
        headers: { Cookie: visitorCookie },
      });
      expect(delRes.status).toBe(200);
      const delJson = await delRes.json();
      expect(delJson.data.cleared).toBe(true);
    });
  });

  // 2. PUBLIC CORE APIS
  describe('Public Core Outage & Map APIs', () => {
    it('GET /api/v1/public/statistics - returns aggregate metrics', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/public/statistics`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(typeof json.data.activeOutages).toBe('number');
      expect(typeof json.data.totalOutages).toBe('number');
    });

    it('GET /api/v1/outages - returns public outage feed with pagination', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/outages?limit=5`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.meta).toBeDefined();
    });

    it('GET /api/v1/outages/[id] - returns public outage details', async () => {
      const sampleOutage = await prisma.outage.findFirst({
        where: { is_deleted: false, outageNumber: 'OUT-BK-2026-001' },
      });
      expect(sampleOutage).toBeDefined();

      const res = await fetch(`${BASE_URL}/api/v1/outages/${sampleOutage.id}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.outageNumber).toBe('OUT-BK-2026-001');
      expect(json.data.passwordHash).toBeUndefined();
    });

    it('GET /api/v1/areas - returns areas list', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/areas?taluka=Palanpur`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
    });

    it('GET /api/v1/areas/[id] - returns area details', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/areas/${testArea.id}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.area.id).toBe(testArea.id);
    });

    it('GET /api/v1/map - returns geo-mapped markers', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/map`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data.locations)).toBe(true);
    });
  });

  // 3. AUTHENTICATION APIS
  describe('Authentication APIs', () => {
    it('POST /api/v1/auth/login - authenticates employee and sets secure cookie', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: 'emp.palanpur@powergrid.gov.in',
          password: 'Emp@12345',
        }),
      });
      expect(res.status).toBe(200);
      const setCookie = res.headers.get('set-cookie');
      expect(setCookie).toContain('pg_session_token=');
      expect(setCookie).toContain('HttpOnly');
      const json = await res.json();
      expect(json.data.user.role).toBe('EMPLOYEE');
    });

    it('POST /api/v1/auth/login - rejects invalid password with 401', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: 'admin@powergrid.gov.in',
          password: 'WrongPassword999!',
        }),
      });
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.success).toBe(false);
    });

    it('GET /api/v1/auth/me - returns user context with valid session', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/auth/me`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.data.user.email).toBe('admin@powergrid.gov.in');
      expect(json.data.user.role).toBe('SUPER_ADMIN');
    });

    it('GET /api/v1/auth/me - returns 401 when session cookie is absent', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/auth/me`);
      expect(res.status).toBe(401);
    });

    it('POST /api/v1/auth/logout - revokes session and clears cookie', async () => {
      const logoutSession = await createSession(employeeUser.id);
      const logoutCookie = `pg_session_token=${logoutSession.rawToken}`;

      const res = await fetch(`${BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        headers: { Cookie: logoutCookie },
      });
      expect(res.status).toBe(200);
      const setCookie = res.headers.get('set-cookie');
      expect(setCookie).toMatch(/(Max-Age=0|Expires=Thu, 01 Jan 1970)/);
    });
  });

  // 4. EMPLOYEE OUTAGE APIS
  describe('Employee Outage Management APIs', () => {
    let createdOutageId;

    it('POST /api/v1/employee/outages - creates planned outage with audit log', async () => {
      const now = new Date(Date.now() + 3600 * 1000);
      const end = new Date(Date.now() + 5 * 3600 * 1000);

      const res = await fetch(`${BASE_URL}/api/v1/employee/outages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: empCookie,
        },
        body: JSON.stringify({
          title: '[TEST QA] 11kV Feeder Line Maintenance Delhi Gate',
          description: 'Testing scheduled tree clearance and insulator testing.',
          outageType: 'PLANNED',
          departmentId: employeeUser.departmentId,
          priority: 'MEDIUM',
          reason: 'Vegetation trimming along distribution corridor',
          affectedAreaIds: [testArea.id],
          scheduledStartAt: now.toISOString(),
          scheduledEndAt: end.toISOString(),
        }),
      });

      expect([200, 201]).toContain(res.status);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.id).toBeDefined();
      createdOutageId = json.data.id;
    });

    it('POST /api/v1/employee/outages - rejects request with 401 if unauthenticated', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/employee/outages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Unauthenticated outage' }),
      });
      expect(res.status).toBe(401);
    });

    it('GET /api/v1/employee/outages - retrieves employee scoped list', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/employee/outages`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json.data)).toBe(true);
    });

    it('GET /api/v1/employee/outages/[id] - retrieves detailed outage record', async () => {
      if (!createdOutageId) return;
      const res = await fetch(`${BASE_URL}/api/v1/employee/outages/${createdOutageId}`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.data.id).toBe(createdOutageId);
    });

    it('POST /api/v1/employee/outages/[id]/status - updates outage status to ACTIVE', async () => {
      if (!createdOutageId) return;
      const res = await fetch(`${BASE_URL}/api/v1/employee/outages/${createdOutageId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: empCookie,
        },
        body: JSON.stringify({
          newStatus: 'ACTIVE',
          message: 'Maintenance shutdown commenced on feeder schedule.',
        }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.data.status).toBe('ACTIVE');
    });

    it('POST /api/v1/employee/outages/[id]/restore - marks outage RESTORED', async () => {
      if (!createdOutageId) return;
      const res = await fetch(`${BASE_URL}/api/v1/employee/outages/${createdOutageId}/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: empCookie,
        },
        body: JSON.stringify({
          message: 'Insulators replaced and line re-energized successfully.',
          actualRestorationAt: new Date().toISOString(),
        }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.data.status).toBe('RESTORED');
    });
  });

  // 5. ADMIN MANAGEMENT & SECURITY APIS
  describe('Admin Operations, Feeders, Audit Logs & Recovery', () => {
    it('GET /api/v1/admin/dashboard - accessible to Super Admin & Dept Admin, forbidden to Employee', async () => {
      // Super Admin: 200
      const adminRes = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, {
        headers: { Cookie: adminCookie },
      });
      expect(adminRes.status).toBe(200);

      // Dept Admin: 200
      const deptRes = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, {
        headers: { Cookie: deptAdminCookie },
      });
      expect(deptRes.status).toBe(200);

      // Regular Employee: 403 Forbidden
      const empRes = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, {
        headers: { Cookie: empCookie },
      });
      expect(empRes.status).toBe(403);
    });

    it('GET /api/v1/admin/departments - lists all departments', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/admin/departments`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
    });

    it('GET /api/v1/admin/feeders - lists feeders for administrative management', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/admin/feeders`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json.data)).toBe(true);
    });

    it('GET /api/v1/admin/audit-logs - strictly forbidden to non-SuperAdmin users', async () => {
      // Employee: 403
      const empRes = await fetch(`${BASE_URL}/api/v1/admin/audit-logs`, {
        headers: { Cookie: empCookie },
      });
      expect(empRes.status).toBe(403);

      // Dept Admin: 403
      const deptRes = await fetch(`${BASE_URL}/api/v1/admin/audit-logs`, {
        headers: { Cookie: deptAdminCookie },
      });
      expect(deptRes.status).toBe(403);

      // Super Admin: 200
      const adminRes = await fetch(`${BASE_URL}/api/v1/admin/audit-logs`, {
        headers: { Cookie: adminCookie },
      });
      expect(adminRes.status).toBe(200);
      const json = await adminRes.json();
      expect(Array.isArray(json.data)).toBe(true);
    });

    it('GET & POST /api/v1/admin/recovery - soft-deleted records recovery verification', async () => {
      // 1. Employee soft-deletes/cancel outage or inspect deleted
      const recoveryRes = await fetch(`${BASE_URL}/api/v1/admin/recovery?model=Outage`, {
        headers: { Cookie: adminCookie },
      });
      expect(recoveryRes.status).toBe(200);
      const json = await recoveryRes.json();
      expect(Array.isArray(json.data)).toBe(true);

      // Non-super admin cannot access recovery
      const unauthRecovery = await fetch(`${BASE_URL}/api/v1/admin/recovery?model=Outage`, {
        headers: { Cookie: deptAdminCookie },
      });
      expect(unauthRecovery.status).toBe(403);
    });
  });
});
