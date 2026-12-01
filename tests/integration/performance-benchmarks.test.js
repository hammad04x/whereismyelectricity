import { describe, it, expect, beforeAll } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { createSession } from '../../src/lib/auth';
import { findUserByEmail } from '../../src/repositories/user.repository';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

function calculatePercentiles(latencies) {
  const sorted = [...latencies].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length * 0.5)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || sorted[sorted.length - 1];
  const p99 = sorted[Math.floor(sorted.length * 0.99)] || sorted[sorted.length - 1];
  const avg = sorted.reduce((sum, v) => sum + v, 0) / sorted.length;
  return { p50, p95, p99, avg };
}

describe('Phase 14: Controlled Performance & Latency Benchmarks', () => {
  let adminAuth;
  let testArea;

  beforeAll(async () => {
    const admin = await findUserByEmail('admin@powergrid.gov.in');
    const session = await createSession(admin.id);
    adminAuth = { Cookie: `pg_session_token=${session.rawToken}` };
    testArea = await prisma.area.findFirst({ where: { is_deleted: false } });
  });

  it('Benchmark 1: Public Homepage & Statistics API Latency Profile', async () => {
    const iterations = 10;
    const latencies = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/api/v1/public/statistics`);
      expect(res.status).toBe(200);
      latencies.push(performance.now() - start);
    }

    const { p50, p95, avg } = calculatePercentiles(latencies);
    console.log(`[PERF STATS] Public Statistics API - Avg: ${avg.toFixed(1)}ms, p50: ${p50.toFixed(1)}ms, p95: ${p95.toFixed(1)}ms`);

    expect(avg).toBeLessThan(1000);
    expect(p95).toBeLessThan(2000);
  }, 15000);

  it('Benchmark 2: Location-Specific Nearby Outages Latency Profile', async () => {
    const iterations = 8;
    const latencies = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/api/public/outages/nearby?areaId=${testArea.id}&radiusKm=15`);
      expect(res.status).toBe(200);
      latencies.push(performance.now() - start);
    }

    const { p50, p95, avg } = calculatePercentiles(latencies);
    console.log(`[PERF NEARBY] Location Nearby Outages API - Avg: ${avg.toFixed(1)}ms, p50: ${p50.toFixed(1)}ms, p95: ${p95.toFixed(1)}ms`);

    expect(avg).toBeLessThan(2500);
  }, 20000);

  it('Benchmark 3: Map Markers Geo Data API Latency Profile', async () => {
    const iterations = 8;
    const latencies = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/api/v1/map`);
      expect(res.status).toBe(200);
      latencies.push(performance.now() - start);
    }

    const { p50, p95, avg } = calculatePercentiles(latencies);
    console.log(`[PERF MAP] Map Data API - Avg: ${avg.toFixed(1)}ms, p50: ${p50.toFixed(1)}ms, p95: ${p95.toFixed(1)}ms`);

    expect(avg).toBeLessThan(1500);
  }, 15000);

  it('Benchmark 4: Admin Dashboard Metrics Aggregation Latency Profile', async () => {
    const iterations = 5;
    const latencies = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/api/v1/admin/dashboard`, { headers: adminAuth });
      expect(res.status).toBe(200);
      latencies.push(performance.now() - start);
    }

    const { p50, p95, avg } = calculatePercentiles(latencies);
    console.log(`[PERF DASHBOARD] Admin Dashboard API - Avg: ${avg.toFixed(1)}ms, p50: ${p50.toFixed(1)}ms, p95: ${p95.toFixed(1)}ms`);

    expect(avg).toBeLessThan(3000);
  }, 20000);
});

