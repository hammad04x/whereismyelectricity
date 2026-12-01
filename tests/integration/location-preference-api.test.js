import { describe, it, expect } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import {
  saveVisitorPreference,
  getVisitorPreference,
  clearVisitorPreference,
  hashVisitorToken,
  generateVisitorToken,
} from '../../src/lib/visitor-preference';
import { resolveVisitorLocation } from '../../src/services/location-resolution.service';

describe('Integration Tests: Anonymous Location Preferences & Security', () => {
  it('generateVisitorToken generates a cryptographically random 64-character hex string', () => {
    const token1 = generateVisitorToken();
    const token2 = generateVisitorToken();
    expect(token1).toHaveLength(64);
    expect(token2).toHaveLength(64);
    expect(token1).not.toBe(token2);
  });

  it('saveVisitorPreference creates an anonymous preference record and stores SHA-256 hash', async () => {
    const palanpurArea = await prisma.area.findFirst({
      where: { code: 'AREA-PAL-DELHI', is_deleted: false },
    });
    expect(palanpurArea).toBeDefined();

    const { rawToken, expiresAt, preference } = await saveVisitorPreference({
      preferredAreaId: palanpurArea.id,
      locationSource: 'MANUAL_SELECTION',
    });

    expect(rawToken).toHaveLength(64);
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(preference.visitorTokenHash).toBe(hashVisitorToken(rawToken));
    expect(preference.preferredAreaId).toBe(palanpurArea.id);
    expect(preference.is_deleted).toBe(false);

    // Retrieve via raw token
    const retrieved = await getVisitorPreference(rawToken);
    expect(retrieved).not.toBeNull();
    expect(retrieved.preferredAreaId).toBe(palanpurArea.id);
    expect(retrieved.area.name).toBe(palanpurArea.name);

    // Clean up
    await clearVisitorPreference(rawToken);
  });

  it('getVisitorPreference rejects tampered, randomized, or invalid tokens', async () => {
    const fakeToken = 'deadbeef1234567890abcdef1234567890abcdef1234567890abcdef12345678';
    const result = await getVisitorPreference(fakeToken);
    expect(result).toBeNull();

    const nullResult = await getVisitorPreference(null);
    expect(nullResult).toBeNull();

    const emptyResult = await getVisitorPreference('');
    expect(emptyResult).toBeNull();
  });

  it('getVisitorPreference rejects expired preferences', async () => {
    const palanpurArea = await prisma.area.findFirst({
      where: { code: 'AREA-PAL-DELHI', is_deleted: false },
    });

    const { rawToken, preference } = await saveVisitorPreference({
      preferredAreaId: palanpurArea.id,
      locationSource: 'MANUAL_SELECTION',
    });

    // Manually expire preference in DB to 2 hours ago
    await prisma.anonymousVisitorPreference.update({
      where: { id: preference.id },
      data: { expiresAt: new Date(Date.now() - 7200 * 1000) },
    });

    const result = await getVisitorPreference(rawToken);
    expect(result).toBeNull();

    // Clean up
    await clearVisitorPreference(rawToken);
  });

  it('clearVisitorPreference performs soft deletion and invalidates future retrieval', async () => {
    const deesaArea = await prisma.area.findFirst({
      where: { code: 'AREA-DEE-COLD', is_deleted: false },
    });

    const { rawToken, preference } = await saveVisitorPreference({
      preferredAreaId: deesaArea.id,
      locationSource: 'GPS_SAVED_PREFERENCE',
    });

    // Verify it exists
    const beforeClear = await getVisitorPreference(rawToken);
    expect(beforeClear).not.toBeNull();

    // Clear
    await clearVisitorPreference(rawToken);

    // Verify subsequent lookup fails
    const afterClear = await getVisitorPreference(rawToken);
    expect(afterClear).toBeNull();

    // Verify soft-deletion policy in DB
    const dbRecord = await prisma.anonymousVisitorPreference.findUnique({
      where: { id: preference.id },
    });
    expect(dbRecord.is_deleted).toBe(true);
    expect(dbRecord.deletedAt).not.toBeNull();
  });

  it('resolveVisitorLocation accurately matches GPS coordinates to nearest Banaskantha locality', async () => {
    // GPS coordinates near Palanpur Delhi Gate Circle (24.175, 72.431)
    const result = await resolveVisitorLocation({
      latitude: 24.1752,
      longitude: 72.4312,
      source: 'GPS_CURRENT_VISIT',
    });

    expect(result.matched).toBe(true);
    expect(result.selectedLocation).toBeDefined();
    expect(result.selectedLocation.taluka).toBe('Palanpur');
    expect(result.selectedLocation.distanceKm).toBeLessThan(2);
    expect(result.nearbyLocations.length).toBeGreaterThan(0);
  });

  it('resolveVisitorLocation rejects distant coordinates outside service area without assigning false village', async () => {
    // Coordinates in Mumbai (19.0760, 72.8777) - more than 500 km away
    const result = await resolveVisitorLocation({
      latitude: 19.0760,
      longitude: 72.8777,
      source: 'GPS_CURRENT_VISIT',
    });

    expect(result.matched).toBe(false);
    expect(result.message).toContain('service network');
    expect(result.selectedLocation).toBeUndefined();
  });
});

