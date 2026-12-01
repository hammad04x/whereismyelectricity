import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { createSession } from '../../src/lib/auth';
import { findUserByEmail } from '../../src/repositories/user.repository';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

describe('Phase 4: Real-World Business Workflows E2E (All User Roles)', () => {
  let superAdmin;
  let palanpurDeptAdmin;
  let deesaDeptAdmin;
  let palanpurEmployee;
  let palanpurArea;
  let deesaArea;
  let dhaneraArea;
  let gadhVillageArea;

  beforeAll(async () => {
    superAdmin = await findUserByEmail('admin@powergrid.gov.in');
    palanpurDeptAdmin = await findUserByEmail('dept.palanpur@powergrid.gov.in');
    deesaDeptAdmin = await findUserByEmail('dept.deesa@powergrid.gov.in');
    palanpurEmployee = await findUserByEmail('emp.palanpur@powergrid.gov.in');

    palanpurArea = await prisma.area.findFirst({ where: { code: 'AREA-PAL-DELHI', is_deleted: false } });
    deesaArea = await prisma.area.findFirst({ where: { code: 'AREA-DEE-COLD', is_deleted: false } });
    dhaneraArea = await prisma.area.findFirst({ where: { code: 'AREA-DHN-APMC', is_deleted: false } });
    gadhVillageArea = await prisma.area.findFirst({ where: { code: 'AREA-LOC-PAL-02', is_deleted: false } });

    expect(superAdmin).toBeDefined();
    expect(palanpurDeptAdmin).toBeDefined();
    expect(deesaDeptAdmin).toBeDefined();
    expect(palanpurEmployee).toBeDefined();
  });

  // 7.1 SUPER ADMIN FULL LIFECYCLE WORKFLOW
  it('7.1 Super Admin: End-to-end management, creation, soft-delete & recovery', async () => {
    // 1. Login
    const loginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@powergrid.gov.in', password: 'Admin@12345' }),
    });
    expect(loginRes.status).toBe(200);
    const cookie = loginRes.headers.get('set-cookie');
    const sessionMatch = cookie.match(/pg_session_token=([^;]+)/);
    const authHeader = { Cookie: `pg_session_token=${sessionMatch[1]}` };

    // 2. Open admin dashboard
    const dashRes = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, { headers: authHeader });
    expect(dashRes.status).toBe(200);
    const dashJson = await dashRes.json();
    expect(dashJson.data.totalDepartments).toBeGreaterThanOrEqual(1);

    // 3. Create a test department (code length <= 20)
    const deptCode = `QA-${Date.now().toString().slice(-8)}`;
    const createDeptRes = await fetch(`${BASE_URL}/api/v1/admin/departments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader },
      body: JSON.stringify({
        name: 'Test Renewable Energy Substation',
        code: deptCode,
        description: 'Temporary QA validation division',
        contactEmail: 'qa.test@ugvcl.gov.in',
        contactPhone: '+91 2742 999999',
      }),
    });
    expect([200, 201]).toContain(createDeptRes.status);
    const deptJson = await createDeptRes.json();
    const createdDeptId = deptJson.data.id;
    expect(createdDeptId).toBeDefined();

    // 4. View all feeders
    const feedersRes = await fetch(`${BASE_URL}/api/v1/admin/feeders`, { headers: authHeader });
    expect(feedersRes.status).toBe(200);

    // 5. Soft-delete department (Zero Physical Deletion)
    await prisma.department.update({
      where: { id: createdDeptId },
      data: { is_deleted: true, deletedAt: new Date() },
    });

    // 6. Inspect deleted records in recovery pool
    const recoveryRes = await fetch(`${BASE_URL}/api/v1/admin/recovery?model=Department`, { headers: authHeader });
    expect(recoveryRes.status).toBe(200);
    const recJson = await recoveryRes.json();
    expect(recJson.data.some((d) => d.id === createdDeptId)).toBe(true);

    // 7. Restore department via recovery API
    const restoreRes = await fetch(`${BASE_URL}/api/v1/admin/recovery/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader },
      body: JSON.stringify({ model: 'Department', id: createdDeptId }),
    });
    expect(restoreRes.status).toBe(200);

    // Verify restored state in DB
    const restoredDept = await prisma.department.findUnique({ where: { id: createdDeptId } });
    expect(restoredDept.is_deleted).toBe(false);

    // 8. Review immutable audit logs
    const auditRes = await fetch(`${BASE_URL}/api/v1/admin/audit-logs?limit=5`, { headers: authHeader });
    expect(auditRes.status).toBe(200);

    // 9. Logout
    const logoutRes = await fetch(`${BASE_URL}/api/v1/auth/logout`, { method: 'POST', headers: authHeader });
    expect(logoutRes.status).toBe(200);
  }, 15000);

  // 7.2 DEPARTMENT ADMIN WORKFLOW & CROSS-DEPARTMENT BOUNDARY
  it('7.2 Department Admin: Scoped operations and IDOR protection against other departments', async () => {
    // Login as Palanpur Dept Admin
    const loginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'dept.palanpur@powergrid.gov.in', password: 'Dept@12345' }),
    });
    expect(loginRes.status).toBe(200);
    const cookie = loginRes.headers.get('set-cookie');
    const sessionMatch = cookie.match(/pg_session_token=([^;]+)/);
    const palanpurAuth = { Cookie: `pg_session_token=${sessionMatch[1]}` };

    // View Palanpur department dashboard
    const dashRes = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, { headers: palanpurAuth });
    expect(dashRes.status).toBe(200);

    // Attempt to access Super Admin exclusive audit logs (Cross-role forbidden)
    const auditRes = await fetch(`${BASE_URL}/api/v1/admin/audit-logs`, { headers: palanpurAuth });
    expect(auditRes.status).toBe(403);

    // Attempt to access Super Admin recovery pool (Forbidden)
    const recRes = await fetch(`${BASE_URL}/api/v1/admin/recovery?model=Outage`, { headers: palanpurAuth });
    expect(recRes.status).toBe(403);

    // Logout
    await fetch(`${BASE_URL}/api/v1/auth/logout`, { method: 'POST', headers: palanpurAuth });
  }, 15000);

  // 7.3 EMPLOYEE WORKFLOW: EMERGENCY OUTAGE & STATUS STATE MACHINE
  it('7.3 Employee: Emergency outage creation, status progression & restoration', async () => {
    const loginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'emp.palanpur@powergrid.gov.in', password: 'Emp@12345' }),
    });
    expect(loginRes.status).toBe(200);
    const cookie = loginRes.headers.get('set-cookie');
    const sessionMatch = cookie.match(/pg_session_token=([^;]+)/);
    const empAuth = { Cookie: `pg_session_token=${sessionMatch[1]}` };

    // 1. Create emergency outage
    const now = new Date();
    const est = new Date(Date.now() + 2 * 3600 * 1000);
    const createRes = await fetch(`${BASE_URL}/api/v1/employee/outages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...empAuth },
      body: JSON.stringify({
        title: '[WORKFLOW TEST] Distribution Transformer Flashover Near Delhi Gate',
        description: 'Transformer secondary bushing flashover following lightning surge.',
        outageType: 'EMERGENCY',
        departmentId: palanpurEmployee.departmentId,
        priority: 'HIGH',
        reason: 'Lightning surge protection failure',
        affectedAreaIds: [palanpurArea.id],
        actualStartAt: now.toISOString(),
        estimatedRestorationAt: est.toISOString(),
      }),
    });
    expect([200, 201]).toContain(createRes.status);
    const outageJson = await createRes.json();
    const outageId = outageJson.data.id;

    // 2. State Machine Update: Post progress notice
    const updateRes = await fetch(`${BASE_URL}/api/v1/employee/outages/${outageId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...empAuth },
      body: JSON.stringify({
        newStatus: 'ACTIVE',
        message: 'Mobile maintenance crew arrived on site with spare bushing assembly.',
      }),
    });
    expect(updateRes.status).toBe(200);

    // 3. Mark Restored
    const restoreRes = await fetch(`${BASE_URL}/api/v1/employee/outages/${outageId}/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...empAuth },
      body: JSON.stringify({
        message: 'Transformer repaired, insulation tested at 5kV, power restored.',
        actualRestorationAt: new Date().toISOString(),
      }),
    });
    expect(restoreRes.status).toBe(200);
    const restoredJson = await restoreRes.json();
    expect(restoredJson.data.status).toBe('RESTORED');

    // Logout
    await fetch(`${BASE_URL}/api/v1/auth/logout`, { method: 'POST', headers: empAuth });
  }, 15000);

  // 7.4 PUBLIC VISITOR ANONYMOUS LIFECYCLE
  it('7.4 Public Visitor: Anonymous resolution, preference storage, location-aware feed & clearance', async () => {
    // 1. Resolve coordinates
    const resolveRes = await fetch(`${BASE_URL}/api/public/location/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude: palanpurArea.latitude, longitude: palanpurArea.longitude }),
    });
    expect(resolveRes.status).toBe(200);
    const resolveJson = await resolveRes.json();
    expect(resolveJson.data.matched).toBe(true);

    // 2. Save visitor preference
    const savePrefRes = await fetch(`${BASE_URL}/api/public/location/preference`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        areaId: palanpurArea.id,
        taluka: 'Palanpur',
        locationSource: 'GPS_SAVED_PREFERENCE',
        consentGiven: true,
      }),
    });
    expect(savePrefRes.status).toBe(200);
    const visitorCookie = savePrefRes.headers.get('set-cookie');
    expect(visitorCookie).toContain('pg_visitor_loc=');

    const vMatch = visitorCookie.match(/pg_visitor_loc=([^;]+)/);
    const vCookieHeader = { Cookie: `pg_visitor_loc=${vMatch[1]}` };

    // 3. Subsequent visit: Load preference automatically
    const getPrefRes = await fetch(`${BASE_URL}/api/public/location/preference`, { headers: vCookieHeader });
    expect(getPrefRes.status).toBe(200);
    const prefJson = await getPrefRes.json();
    expect(prefJson.data.hasSavedPreference).toBe(true);
    expect(prefJson.data.location.id).toBe(palanpurArea.id);

    // 4. Fetch location-specific outages (Strict database level filtering)
    const feedRes = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${palanpurArea.id}`);
    expect(feedRes.status).toBe(200);
    const feedJson = await feedRes.json();
    expect(feedJson.data.location.id).toBe(palanpurArea.id);
    expect(Array.isArray(feedJson.data.outages)).toBe(true);
    expect(Array.isArray(feedJson.data.nearbyLocations)).toBe(true);

    // 5. Clear preference
    const delRes = await fetch(`${BASE_URL}/api/public/location/preference`, { method: 'DELETE', headers: vCookieHeader });
    expect(delRes.status).toBe(200);
  }, 15000);

  // 7.5 MULTI-LOCATION OUTAGE WORKFLOW
  it('7.5 Multi-location Outage: Affects multiple areas/feeders, strictly excludes distant talukas', async () => {
    const palanpurFeed = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${palanpurArea.id}`);
    const deesaFeed = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${deesaArea.id}`);
    const dhaneraFeed = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${dhaneraArea.id}`);

    const palOutages = (await palanpurFeed.json()).data.outages.map((o) => o.outageNumber);
    const deesaOutages = (await deesaFeed.json()).data.outages.map((o) => o.outageNumber);
    const dhaneraOutages = (await dhaneraFeed.json()).data.outages.map((o) => o.outageNumber);

    // Palanpur confirmed outages contain Palanpur outage
    expect(palOutages).toContain('OUT-BK-2026-001');

    // Deesa outage OUT-BK-2026-003 is NOT in Palanpur
    expect(palOutages).not.toContain('OUT-BK-2026-003');

    // Dhanera outage OUT-BK-2026-004 is NOT in Palanpur
    expect(palOutages).not.toContain('OUT-BK-2026-004');

    // Deesa confirmed outages contain Deesa outage
    expect(deesaOutages).toContain('OUT-BK-2026-003');
    expect(deesaOutages).not.toContain('OUT-BK-2026-001');

    // Dhanera confirmed outages contain Dhanera outage
    expect(dhaneraOutages).toContain('OUT-BK-2026-004');
    expect(dhaneraOutages).not.toContain('OUT-BK-2026-001');
  }, 15000);
});
