import { describe, it, expect } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { getOutageStatistics, findOutages } from '../../src/repositories/outage.repository';
import { findUserByEmail } from '../../src/repositories/user.repository';
import { verifyPassword } from '../../src/lib/auth';

describe('Integration Tests: Outage Repository & Auth Operations', () => {
  it('getOutageStatistics calculates counts from active records without error', async () => {
    const stats = await getOutageStatistics();
    expect(stats).toBeDefined();
    expect(typeof stats.activeOutages).toBe('number');
    expect(typeof stats.upcomingShutdowns).toBe('number');
    expect(typeof stats.restoredToday).toBe('number');
    expect(stats.totalOutages).toBeGreaterThanOrEqual(1);
  });

  it('findOutages returns seeded records and excludes soft-deleted items', async () => {
    const result = await findOutages({ limit: 10 });
    expect(result.items.length).toBeGreaterThan(0);

    for (const outage of result.items) {
      expect(outage.is_deleted).toBe(false);
      expect(outage.outageNumber).toBeDefined();
      expect(outage.affectedAreas).toBeDefined();
    }
  });

  it('super admin user exists in DB and verifies password correctly', async () => {
    const adminUser = await findUserByEmail('admin@powergrid.gov.in');
    expect(adminUser).toBeDefined();
    expect(adminUser.role).toBe('SUPER_ADMIN');
    expect(adminUser.isActive).toBe(true);

    const isMatch = await verifyPassword('Admin@12345', adminUser.passwordHash);
    expect(isMatch).toBe(true);

    const isBadMatch = await verifyPassword('WrongPassword123', adminUser.passwordHash);
    expect(isBadMatch).toBe(false);
  });
});

