import { describe, it, expect, beforeAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { createSession } from '../../src/lib/auth';
import { findUserByEmail } from '../../src/repositories/user.repository';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

describe('Phase 13: Live UI QA & All 19 Page Route Checks', () => {
  let superAdmin;
  let employee;
  let adminCookie;
  let empCookie;
  let sampleArea;
  let sampleOutage;

  beforeAll(async () => {
    superAdmin = await findUserByEmail('admin@powergrid.gov.in');
    employee = await findUserByEmail('emp.palanpur@powergrid.gov.in');

    const adminSession = await createSession(superAdmin.id);
    adminCookie = `pg_session_token=${adminSession.rawToken}`;

    const empSession = await createSession(employee.id);
    empCookie = `pg_session_token=${empSession.rawToken}`;

    sampleArea = await prisma.area.findFirst({ where: { is_deleted: false } });
    sampleOutage = await prisma.outage.findFirst({ where: { is_deleted: false } });

    expect(sampleArea).toBeDefined();
    expect(sampleOutage).toBeDefined();
  });

  // 1. PUBLIC PAGES (8 PAGES)
  describe('Public UI Pages (8 Routes)', () => {
    it('1. GET / - renders public home page with location header and outage sections', async () => {
      const res = await fetch(`${BASE_URL}/`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain('PowerGrid');
      expect(html).toContain('Electricity');
    });

    it('2. GET /about - renders public about page', async () => {
      const res = await fetch(`${BASE_URL}/about`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain('About');
    });

    it('3. GET /areas - renders geographical directory page', async () => {
      const res = await fetch(`${BASE_URL}/areas`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('4. GET /areas/[id] - renders area-specific detail page', async () => {
      const res = await fetch(`${BASE_URL}/areas/${sampleArea.id}`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('5. GET /outages - renders public outages feed', async () => {
      const res = await fetch(`${BASE_URL}/outages`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('6. GET /outages/[id] - renders outage detail page', async () => {
      const res = await fetch(`${BASE_URL}/outages/${sampleOutage.id}`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('7. GET /planned-shutdowns - renders planned maintenance shutdowns schedule', async () => {
      const res = await fetch(`${BASE_URL}/planned-shutdowns`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('8. GET /map - renders interactive map container', async () => {
      const res = await fetch(`${BASE_URL}/map`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });
  });

  // 2. AUTHENTICATION UI (1 PAGE)
  describe('Authentication UI (1 Route)', () => {
    it('9. GET /employee-login - renders employee portal login form', async () => {
      const res = await fetch(`${BASE_URL}/employee-login`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.toLowerCase()).toContain('login');
      expect(html).toContain('Employee Code');
    });
  });

  // 3. EMPLOYEE PORTAL PAGES (5 PAGES)
  describe('Employee Portal UI Pages (5 Routes)', () => {
    it('10. GET /employee/dashboard - renders employee operational dashboard with active session', async () => {
      const res = await fetch(`${BASE_URL}/employee/dashboard`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('11. GET /employee/outages - renders employee outages list', async () => {
      const res = await fetch(`${BASE_URL}/employee/outages`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('12. GET /employee/outages/[id] - renders outage management workspace', async () => {
      const res = await fetch(`${BASE_URL}/employee/outages/${sampleOutage.id}`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('13. GET /employee/outages/new-planned - renders planned shutdown submission form', async () => {
      const res = await fetch(`${BASE_URL}/employee/outages/new-planned`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('14. GET /employee/outages/new-emergency - renders emergency incident reporting form', async () => {
      const res = await fetch(`${BASE_URL}/employee/outages/new-emergency`, {
        headers: { Cookie: empCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });
  });

  // 4. ADMIN PORTAL PAGES (5 PAGES)
  describe('Admin Portal UI Pages (5 Routes)', () => {
    it('15. GET /admin/dashboard - renders Super Admin headquarters dashboard', async () => {
      const res = await fetch(`${BASE_URL}/admin/dashboard`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('16. GET /admin/departments - renders departments management interface', async () => {
      const res = await fetch(`${BASE_URL}/admin/departments`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('17. GET /admin/employees - renders employee accounts and assignments management', async () => {
      const res = await fetch(`${BASE_URL}/admin/employees`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('18. GET /admin/audit-logs - renders immutable system audit trail viewer', async () => {
      const res = await fetch(`${BASE_URL}/admin/audit-logs`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });

    it('19. GET /admin/recovery - renders zero physical deletion soft-delete recovery pool', async () => {
      const res = await fetch(`${BASE_URL}/admin/recovery`, {
        headers: { Cookie: adminCookie },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.length).toBeGreaterThan(500);
    });
  });
});
