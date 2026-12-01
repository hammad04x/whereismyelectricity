import { describe, it, expect, beforeAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { getLocationSpecificOutages } from '../../src/services/location-outage.service';

describe('Integration Tests: Strict Server-Side Outage Filtering', () => {
  let palanpurArea;
  let deesaArea;
  let dhaneraArea;
  let gadhNearbyVillageArea;
  let testOutageD;

  beforeAll(async () => {
    palanpurArea = await prisma.area.findFirst({
      where: { code: 'AREA-PAL-DELHI', is_deleted: false },
    });
    deesaArea = await prisma.area.findFirst({
      where: { code: 'AREA-DEE-COLD', is_deleted: false },
    });
    dhaneraArea = await prisma.area.findFirst({
      where: { code: 'AREA-DHN-APMC', is_deleted: false },
    });
    gadhNearbyVillageArea = await prisma.area.findFirst({
      where: { code: 'AREA-LOC-PAL-02', is_deleted: false }, // Gadh Village Center
    });

    expect(palanpurArea).toBeDefined();
    expect(deesaArea).toBeDefined();
    expect(dhaneraArea).toBeDefined();
    expect(gadhNearbyVillageArea).toBeDefined();

    // Create Outage D affecting only Gadh Village (near Palanpur, but distinct locality)
    const deptPalanpur = await prisma.department.findFirst({
      where: { code: 'UGVCL-PAL', is_deleted: false },
    });

    testOutageD = await prisma.outage.upsert({
      where: { outageNumber: 'TEST-OUT-GADH-001' },
      update: {
        is_deleted: false,
        deletedAt: null,
      },
      create: {
        outageNumber: 'TEST-OUT-GADH-001',
        title: '[TEST] Localized Distribution Transformer Overload in Gadh Village',
        description: 'Blown secondary fuse on 63kVA distribution transformer in Gadh.',
        outageType: 'EMERGENCY',
        status: 'ACTIVE',
        priority: 'MEDIUM',
        reason: 'Agricultural pump load imbalance',
        departmentId: deptPalanpur.id,
        actualStartAt: new Date(),
        estimatedRestorationAt: new Date(Date.now() + 2 * 3600 * 1000),
      },
    });

    const affExists = await prisma.outageAffectedArea.findFirst({
      where: { outageId: testOutageD.id, areaId: gadhNearbyVillageArea.id },
    });
    if (!affExists) {
      await prisma.outageAffectedArea.create({
        data: {
          outageId: testOutageD.id,
          areaId: gadhNearbyVillageArea.id,
          notes: 'Affects only Gadh residential cluster',
        },
      });
    }
  });

  it('Filtering Rule 1: Selecting Palanpur returns only Palanpur outages and excludes Deesa and Dhanera', async () => {
    const result = await getLocationSpecificOutages({
      areaId: palanpurArea.id,
      radiusKm: 15,
    });

    expect(result.location).toBeDefined();
    expect(result.location.id).toBe(palanpurArea.id);
    expect(result.outages.length).toBeGreaterThanOrEqual(1);

    const outageNumbers = result.outages.map((o) => o.outageNumber);

    // Confirmed Palanpur outage is returned
    expect(outageNumbers).toContain('OUT-BK-2026-001');

    // Unrelated Deesa outage is NOT returned
    expect(outageNumbers).not.toContain('OUT-BK-2026-003');

    // Unrelated Dhanera outage is NOT returned
    expect(outageNumbers).not.toContain('OUT-BK-2026-004');
  });

  it('Filtering Rule 2: Does not infer that an outage in a nearby village affects Palanpur', async () => {
    const result = await getLocationSpecificOutages({
      areaId: palanpurArea.id,
      radiusKm: 25,
    });

    const outageNumbers = result.outages.map((o) => o.outageNumber);

    // Outage D affects Gadh village. It must NOT appear in Palanpur confirmed outages
    expect(outageNumbers).not.toContain('TEST-OUT-GADH-001');

    // Gadh appears strictly in the separate nearbyLocations list, NOT in confirmed outages
    const nearbyNames = result.nearbyLocations.map((n) => n.name);
    expect(nearbyNames.some((name) => name.includes('Gadh'))).toBe(true);
  });

  it('Filtering Rule 3: Selecting Gadh village returns Outage D and excludes Palanpur city outage', async () => {
    const result = await getLocationSpecificOutages({
      areaId: gadhNearbyVillageArea.id,
      radiusKm: 15,
    });

    expect(result.location.id).toBe(gadhNearbyVillageArea.id);

    const outageNumbers = result.outages.map((o) => o.outageNumber);
    expect(outageNumbers).toContain('TEST-OUT-GADH-001');
    expect(outageNumbers).not.toContain('OUT-BK-2026-001'); // Palanpur city outage excluded
  });

  it('Filtering Rule 4: Soft-deleted outages are strictly excluded by database query', async () => {
    // Soft-delete Outage D
    await prisma.outage.update({
      where: { id: testOutageD.id },
      data: { is_deleted: true, deletedAt: new Date() },
    });

    const result = await getLocationSpecificOutages({
      areaId: gadhNearbyVillageArea.id,
    });

    const outageNumbers = result.outages.map((o) => o.outageNumber);
    expect(outageNumbers).not.toContain('TEST-OUT-GADH-001');

    // Restore Outage D
    await prisma.outage.update({
      where: { id: testOutageD.id },
      data: { is_deleted: false, deletedAt: null },
    });
  });

  it('Filtering Rule 5: Pagination works correctly server-side without loading entire table', async () => {
    const page1 = await getLocationSpecificOutages({
      areaId: palanpurArea.id,
      limit: 1,
      page: 1,
    });

    expect(page1.outages.length).toBeLessThanOrEqual(1);
    expect(page1.meta.limit).toBe(1);
    expect(page1.meta.page).toBe(1);
  });
});
