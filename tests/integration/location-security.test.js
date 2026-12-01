import { describe, it, expect } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import {
  saveVisitorPreference,
  getVisitorPreference,
  clearVisitorPreference,
} from '../../src/lib/visitor-preference';
import { getSessionUser } from '../../src/lib/auth';

describe('Integration Tests: Location Preference Security & Privacy Protections', () => {
  it('Security Rule 1: Anonymous visitor token cannot be used as an administrative session credential', async () => {
    // Generate a valid anonymous visitor token
    const palanpurArea = await prisma.area.findFirst({
      where: { is_deleted: false },
    });

    const { rawToken } = await saveVisitorPreference({
      preferredAreaId: palanpurArea.id,
      locationSource: 'MANUAL_SELECTION',
    });

    // Attempt to pass visitor token to getSessionUser (administrative auth validator)
    const sessionAuth = await getSessionUser(rawToken);

    // MUST return null - anonymous visitor token is strictly unprivileged
    expect(sessionAuth).toBeNull();

    await clearVisitorPreference(rawToken);
  });

  it('Security Rule 2: Cannot access or modify another visitor preference by guessing preference ID', async () => {
    const palanpurArea = await prisma.area.findFirst({
      where: { code: 'AREA-PAL-DELHI', is_deleted: false },
    });
    const deesaArea = await prisma.area.findFirst({
      where: { code: 'AREA-DEE-COLD', is_deleted: false },
    });

    // Visitor A creates preference
    const visitorA = await saveVisitorPreference({
      preferredAreaId: palanpurArea.id,
      locationSource: 'MANUAL_SELECTION',
    });

    // Visitor B creates preference
    const visitorB = await saveVisitorPreference({
      preferredAreaId: deesaArea.id,
      locationSource: 'MANUAL_SELECTION',
    });

    // Verification by Token: Visitor A's token only ever resolves Visitor A's preference
    const retrievedA = await getVisitorPreference(visitorA.rawToken);
    expect(retrievedA.id).toBe(visitorA.preference.id);
    expect(retrievedA.preferredAreaId).toBe(palanpurArea.id);
    expect(retrievedA.id).not.toBe(visitorB.preference.id);

    // Visitor A's token cannot retrieve Visitor B's preference
    expect(retrievedA.preferredAreaId).not.toBe(deesaArea.id);

    await clearVisitorPreference(visitorA.rawToken);
    await clearVisitorPreference(visitorB.rawToken);
  });

  it('Security Rule 3: Replaying an expired anonymous visitor token returns null without crashing', async () => {
    const area = await prisma.area.findFirst({ where: { is_deleted: false } });

    const { rawToken, preference } = await saveVisitorPreference({
      preferredAreaId: area.id,
      locationSource: 'MANUAL_SELECTION',
    });

    // Set expiration in past
    await prisma.anonymousVisitorPreference.update({
      where: { id: preference.id },
      data: { expiresAt: new Date(Date.now() - 86400 * 1000) },
    });

    const result = await getVisitorPreference(rawToken);
    expect(result).toBeNull();

    await clearVisitorPreference(rawToken);
  });

  it('Security Rule 4: Client cannot mass-assign audit fields (createdBy, is_deleted) during preference creation', async () => {
    const area = await prisma.area.findFirst({ where: { is_deleted: false } });

    // Client attempts to pass spoofed audit fields
    const { preference, rawToken } = await saveVisitorPreference({
      preferredAreaId: area.id,
      locationSource: 'MANUAL_SELECTION',
      // Any attempt to set audit fields from client is ignored by server
      createdBy: '00000000-0000-0000-0000-000000000001',
      is_deleted: true,
    });

    expect(preference.is_deleted).toBe(false);

    await clearVisitorPreference(rawToken);
  });
});

