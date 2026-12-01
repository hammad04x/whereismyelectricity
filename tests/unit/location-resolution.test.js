import { describe, it, expect } from 'vitest';
import {
  calculateHaversineDistance,
  validateCoordinates,
} from '../../src/services/location-resolution.service';

describe('Unit Tests: Location Resolution & Distance Calculation', () => {
  it('calculateHaversineDistance accurately computes distance between known coordinates', () => {
    // Palanpur (24.1722, 72.4346) to Deesa (24.2584, 72.1804) is approx 27.5 km
    const distance = calculateHaversineDistance(24.1722, 72.4346, 24.2584, 72.1804);
    expect(distance).toBeGreaterThan(25);
    expect(distance).toBeLessThan(30);

    // Distance from a location to itself is 0
    const zeroDistance = calculateHaversineDistance(24.1722, 72.4346, 24.1722, 72.4346);
    expect(zeroDistance).toBe(0);
  });

  it('calculateHaversineDistance gracefully handles null or undefined coordinates', () => {
    expect(calculateHaversineDistance(null, 72.4346, 24.1722, 72.4346)).toBe(Infinity);
    expect(calculateHaversineDistance(24.1722, null, 24.1722, 72.4346)).toBe(Infinity);
    expect(calculateHaversineDistance(undefined, undefined, 24.1722, 72.4346)).toBe(Infinity);
  });

  it('validateCoordinates validates and accepts legitimate latitudes and longitudes', () => {
    const valid = validateCoordinates('24.1722', '72.4346');
    expect(valid.valid).toBe(true);
    expect(valid.latitude).toBeCloseTo(24.1722);
    expect(valid.longitude).toBeCloseTo(72.4346);
  });

  it('validateCoordinates rejects out-of-range latitudes (> 90 or < -90)', () => {
    const invalidLatHigh = validateCoordinates('91.5', '72.4346');
    expect(invalidLatHigh.valid).toBe(false);
    expect(invalidLatHigh.error).toContain('Latitude must be between -90 and 90');

    const invalidLatLow = validateCoordinates('-95.0', '72.4346');
    expect(invalidLatLow.valid).toBe(false);
  });

  it('validateCoordinates rejects out-of-range longitudes (> 180 or < -180)', () => {
    const invalidLngHigh = validateCoordinates('24.1722', '185.0');
    expect(invalidLngHigh.valid).toBe(false);
    expect(invalidLngHigh.error).toContain('Longitude must be between -180 and 180');

    const invalidLngLow = validateCoordinates('24.1722', '-190.0');
    expect(invalidLngLow.valid).toBe(false);
  });

  it('validateCoordinates rejects non-numeric or malformed coordinate strings', () => {
    const malformed = validateCoordinates('abc', 'def');
    expect(malformed.valid).toBe(false);
    expect(malformed.error).toContain('Coordinates must be valid numbers');
  });
});

