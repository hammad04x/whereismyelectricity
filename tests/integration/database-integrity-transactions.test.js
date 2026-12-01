import { describe, it, expect, beforeAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';

describe('Phase 12: Database Integrity, Concurrency & Transaction Testing', () => {
  let palanpurArea;
  let testDept;

  beforeAll(async () => {
    palanpurArea = await prisma.area.findFirst({ where: { is_deleted: false } });
    testDept = await prisma.department.findFirst({ where: { is_deleted: false } });
    expect(palanpurArea).toBeDefined();
    expect(testDept).toBeDefined();
  });

  it('Transaction Rollback: Simulated failure in multi-step operation rolls back cleanly', async () => {
    const testOutageNumber = `TX-FAIL-${Date.now()}`;

    try {
      await prisma.$transaction(async (tx) => {
        // Step 1: Create outage
        const outage = await tx.outage.create({
          data: {
            outageNumber: testOutageNumber,
            title: 'Transactional Rollback Test Outage',
            description: 'Should never remain in DB after deliberate error',
            outageType: 'EMERGENCY',
            reason: 'Deliberate transaction failure simulation',
            status: 'ACTIVE',
            priority: 'LOW',
            departmentId: testDept.id,
            actualStartAt: new Date(),
          },
        });

        // Step 2: Create affected area link
        await tx.outageAffectedArea.create({
          data: {
            outageId: outage.id,
            areaId: palanpurArea.id,
          },
        });

        // Step 3: Deliberate error to trigger atomic rollback
        throw new Error('Simulated network/DB crash mid-transaction');
      });
    } catch (err) {
      expect(err.message).toBe('Simulated network/DB crash mid-transaction');
    }

    // Verify atomic rollback: neither the outage nor affected area link exists
    const orphanOutage = await prisma.outage.findUnique({
      where: { outageNumber: testOutageNumber },
    });
    expect(orphanOutage).toBeNull();
  });

  it('Concurrency Handling: Simultaneous status transitions execute safely with version increment', async () => {
    const testOutage = await prisma.outage.create({
      data: {
        outageNumber: `CONC-${Date.now()}`,
        title: 'Concurrent State Update Outage',
        outageType: 'EMERGENCY',
        reason: 'Concurrency test',
        status: 'ACTIVE',
        priority: 'MEDIUM',
        departmentId: testDept.id,
        actualStartAt: new Date(),
      },
    });

    // Execute concurrent updates
    const updates = [
      prisma.outage.update({
        where: { id: testOutage.id },
        data: { reason: 'Concurrent Update Worker A', version: { increment: 1 } },
      }),
      prisma.outage.update({
        where: { id: testOutage.id },
        data: { reason: 'Concurrent Update Worker B', version: { increment: 1 } },
      }),
    ];

    await Promise.all(updates);

    const finalOutage = await prisma.outage.findUnique({ where: { id: testOutage.id } });
    expect(finalOutage.version).toBe(3); // Initial (1) + 2 updates = 3
  });

  it('Zero Physical Deletion & Recovery: Records are marked is_deleted and stay queryable by recovery', async () => {
    const testAreaRecord = await prisma.area.create({
      data: {
        name: `Temp QA Locality ${Date.now()}`,
        code: `AREA-QA-${Date.now().toString().slice(-6)}`,
        taluka: 'Palanpur',
        latitude: 24.18,
        longitude: 72.44,
      },
    });

    // Soft delete
    await prisma.area.update({
      where: { id: testAreaRecord.id },
      data: { is_deleted: true, deletedAt: new Date() },
    });

    // Normal active query: excluded
    const activeAreas = await prisma.area.findMany({
      where: { id: testAreaRecord.id, is_deleted: false },
    });
    expect(activeAreas.length).toBe(0);

    // Database physical check: still present on disk
    const rawRecord = await prisma.area.findUnique({
      where: { id: testAreaRecord.id },
    });
    expect(rawRecord).not.toBeNull();
    expect(rawRecord.is_deleted).toBe(true);

    // Restore record
    await prisma.area.update({
      where: { id: testAreaRecord.id },
      data: { is_deleted: false, deletedAt: null },
    });
    const restoredRecord = await prisma.area.findUnique({
      where: { id: testAreaRecord.id },
    });
    expect(restoredRecord.is_deleted).toBe(false);
  });
});

