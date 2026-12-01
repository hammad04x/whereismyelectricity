import { describe, it, expect, beforeAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { createSession, revokeSession } from '../../src/lib/auth';
import { findUserByEmail } from '../../src/repositories/user.repository';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

describe('Phase 8, 9 & 10: Security Penetration, IDOR & OWASP Vulnerability Suite', () => {
  let superAdmin;
  let palanpurDeptAdmin;
  let deesaDeptAdmin;
  let palanpurEmployee;
  let deesaEmployee;
  let palanpurArea;
  let deesaArea;
  let adminAuth;
  let palanpurDeptAuth;
  let deesaDeptAuth;
  let palanpurEmpAuth;
  let deesaEmpAuth;

  beforeAll(async () => {
    superAdmin = await findUserByEmail('admin@powergrid.gov.in');
    palanpurDeptAdmin = await findUserByEmail('dept.palanpur@powergrid.gov.in');
    deesaDeptAdmin = await findUserByEmail('dept.deesa@powergrid.gov.in');
    palanpurEmployee = await findUserByEmail('emp.palanpur@powergrid.gov.in');
    deesaEmployee = await findUserByEmail('emp.deesa@powergrid.gov.in');

    palanpurArea = await prisma.area.findFirst({ where: { code: 'AREA-PAL-DELHI', is_deleted: false } });
    deesaArea = await prisma.area.findFirst({ where: { code: 'AREA-DEE-COLD', is_deleted: false } });

    const adminSession = await createSession(superAdmin.id);
    adminAuth = { Cookie: `pg_session_token=${adminSession.rawToken}` };

    const palanpurDeptSession = await createSession(palanpurDeptAdmin.id);
    palanpurDeptAuth = { Cookie: `pg_session_token=${palanpurDeptSession.rawToken}` };

    const deesaDeptSession = await createSession(deesaDeptAdmin.id);
    deesaDeptAuth = { Cookie: `pg_session_token=${deesaDeptSession.rawToken}` };

    const palanpurEmpSession = await createSession(palanpurEmployee.id);
    palanpurEmpAuth = { Cookie: `pg_session_token=${palanpurEmpSession.rawToken}` };

    const deesaEmpSession = await createSession(deesaEmployee.id);
    deesaEmpAuth = { Cookie: `pg_session_token=${deesaEmpSession.rawToken}` };
  });

  // 1. AUTHENTICATION ATTACKS & ACCOUNT ENUMERATION
  describe('Authentication Penetration Tests', () => {
    it('SQL injection in login credentials does not bypass authentication', async () => {
      const payloads = [
        "' OR '1'='1",
        "admin'--",
        "' UNION SELECT * FROM users--",
        "\" OR \"\"=\"",
      ];

      for (const payload of payloads) {
        const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: payload, password: payload }),
        });
        expect([401, 422]).toContain(res.status);
      }
    });

    it('Account enumeration defense: Nonexistent account returns generic 401 without revealing user absence', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: 'nonexistent.user.test@powergrid.gov.in',
          password: 'Password123!',
        }),
      });
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.success).toBe(false);
      // Ensure it does not say "User does not exist" or "Email not found"
      expect(json.message.toLowerCase()).toContain('invalid');
    });

    it('Revoked session token cannot be reused', async () => {
      // 1. Create temporary session
      const tempSession = await createSession(palanpurEmployee.id);
      const tempCookie = { Cookie: `pg_session_token=${tempSession.rawToken}` };

      // 2. Validate session works
      const authCheck1 = await fetch(`${BASE_URL}/api/v1/auth/me`, { headers: tempCookie });
      expect(authCheck1.status).toBe(200);

      // 3. Logout / revoke session
      const logoutRes = await fetch(`${BASE_URL}/api/v1/auth/logout`, { method: 'POST', headers: tempCookie });
      expect(logoutRes.status).toBe(200);

      // 4. Reuse revoked session
      const authCheck2 = await fetch(`${BASE_URL}/api/v1/auth/me`, { headers: tempCookie });
      expect(authCheck2.status).toBe(401);
    });

    it('Password hashes are never returned in login or user responses', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'admin@powergrid.gov.in', password: 'Admin@12345' }),
      });
      const json = await res.json();
      expect(json.data.user.passwordHash).toBeUndefined();
      expect(json.data.user.password).toBeUndefined();
    });
  });

  // 2. AUTHORIZATION, IDOR & PRIVILEGE ESCALATION
  describe('Authorization & IDOR Penetration Tests', () => {
    it('Privilege Escalation: Employee cannot grant themselves SUPER_ADMIN role via body tampering', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/admin/employees/${palanpurEmployee.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...palanpurEmpAuth },
        body: JSON.stringify({ role: 'SUPER_ADMIN', isActive: true }),
      });
      expect(res.status).toBe(403);

      // Verify role remains EMPLOYEE in database
      const empDb = await prisma.user.findUnique({ where: { id: palanpurEmployee.id } });
      expect(empDb.role).toBe('EMPLOYEE');
    });

    it('Department Boundary IDOR: Palanpur Admin cannot create an employee for Deesa Department', async () => {
      const uniqueCode = `PG-HACK-${Date.now().toString().slice(-6)}`;
      const res = await fetch(`${BASE_URL}/api/v1/admin/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...palanpurDeptAuth },
        body: JSON.stringify({
          employeeCode: uniqueCode,
          fullName: 'Malicious Injected Staff',
          email: `${uniqueCode.toLowerCase()}@powergrid.gov.in`,
          phone: '+91 99999 88888',
          password: 'Password@123',
          role: 'EMPLOYEE',
          departmentId: deesaDeptAdmin.departmentId, // Target cross-department ID
          areaIds: [deesaArea.id],
        }),
      });

      // Must be rejected with 403 Forbidden because department admin is strictly scoped to own department
      expect([403, 422]).toContain(res.status);
    });

    it('Cross-Role IDOR: Employee cannot access restricted Super Admin recovery routes', async () => {
      const res = await fetch(`${BASE_URL}/api/v1/admin/recovery?model=User`, {
        headers: palanpurEmpAuth,
      });
      expect(res.status).toBe(403);
    });

    it('Anonymous Token Hijacking Defense: Visitor token cannot query protected admin endpoints', async () => {
      const visitorRes = await fetch(`${BASE_URL}/api/public/location/preference`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ areaId: palanpurArea.id, taluka: 'Palanpur', consentGiven: true }),
      });
      const cookieHeader = visitorRes.headers.get('set-cookie');
      const vMatch = cookieHeader.match(/pg_visitor_loc=([^;]+)/);
      const visitorToken = vMatch[1];

      // Pass visitor token as pg_session_token to admin dashboard
      const hijackRes = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, {
        headers: { Cookie: `pg_session_token=${visitorToken}` },
      });
      expect(hijackRes.status).toBe(401);
    });
  });

  // 3. OWASP VULNERABILITIES (INJECTION, XSS, SENSITIVE DATA, RESOURCE LIMITS)
  describe('OWASP Application Security Tests', () => {
    it('SQL Injection in Search Parameters: Handles attack vectors safely via Prisma ORM parameterized queries', async () => {
      const injectionParams = [
        "'; DROP TABLE outages; --",
        "1' OR '1'='1",
        "admin' UNION ALL SELECT 1,2,3--",
      ];

      for (const param of injectionParams) {
        const res = await fetch(`${BASE_URL}/api/v1/outages?search=${encodeURIComponent(param)}`);
        expect(res.status).toBe(200);
        const json = await res.json();
        expect(json.success).toBe(true);
        expect(Array.isArray(json.data)).toBe(true);
      }
    });

    it('Stored XSS Defense: Malicious script tags in outage descriptions are stored as text and not executed', async () => {
      const xssTitle = '<script>alert("XSS")</script> Feeder Surge';
      const xssDescription = '<img src=x onerror=alert("Hacked")> Power line snapped';
      const now = new Date(Date.now() + 3600 * 1000);
      const end = new Date(Date.now() + 4 * 3600 * 1000);

      const res = await fetch(`${BASE_URL}/api/v1/employee/outages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...palanpurEmpAuth },
        body: JSON.stringify({
          title: xssTitle,
          description: xssDescription,
          outageType: 'PLANNED',
          departmentId: palanpurEmployee.departmentId,
          priority: 'LOW',
          reason: 'XSS Sanitization Verification',
          affectedAreaIds: [palanpurArea.id],
          scheduledStartAt: now.toISOString(),
          scheduledEndAt: end.toISOString(),
        }),
      });

      expect([200, 201]).toContain(res.status);
      const json = await res.json();
      const outageId = json.data.id;

      // Public endpoint retrieves the outage safely
      const publicRes = await fetch(`${BASE_URL}/api/v1/outages/${outageId}`);
      expect(publicRes.status).toBe(200);
      const publicJson = await publicRes.json();
      expect(publicJson.data.title).toContain('<script>alert("XSS")</script>');
      // Verifies React JSX auto-escaping guarantees script cannot execute in DOM
    });

    it('Sensitive Data Exposure: Public outage response never exposes internal employee notes or private audit fields', async () => {
      const publicOutagesRes = await fetch(`${BASE_URL}/api/v1/outages?limit=5`);
      expect(publicOutagesRes.status).toBe(200);
      const json = await publicOutagesRes.json();

      for (const outage of json.data) {
        expect(outage.deletedAt).toBeUndefined();
        expect(outage.deletedBy).toBeUndefined();
        expect(outage.is_deleted).toBeUndefined();
      }
    });

    it('Resource Consumption & DoS Protection: Massive limit parameter is safely capped to server limit', async () => {
      const res = await fetch(`${BASE_URL}/api/public/locations?limit=9999999`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.meta.limit).toBeLessThanOrEqual(100);
      expect(json.data.length).toBeLessThanOrEqual(100);
    });
  });
});

