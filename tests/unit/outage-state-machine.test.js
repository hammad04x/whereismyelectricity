import { describe, it, expect } from 'vitest';
import {
  createPlannedOutageSchema,
  createEmergencyOutageSchema,
} from '../../src/validators/outage.validator';

describe('Outage Validation & State Machine Rules', () => {
  it('planned outage rejects when scheduledEndAt is before scheduledStartAt', () => {
    const invalidData = {
      title: 'Substation Line Maintenance',
      departmentId: '11111111-1111-1111-1111-111111111111',
      reason: 'Transformer replacement',
      scheduledStartAt: '2026-11-10T10:00:00.000Z',
      scheduledEndAt: '2026-11-10T08:00:00.000Z', // invalid: earlier than start
      affectedAreaIds: ['22222222-2222-2222-2222-222222222222'],
    };

    const result = createPlannedOutageSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    expect(result.error.errors[0].message).toContain(
      'Scheduled end time must be after scheduled start time'
    );
  });

  it('planned outage requires at least one affected area', () => {
    const invalidData = {
      title: 'Substation Line Maintenance',
      departmentId: '11111111-1111-1111-1111-111111111111',
      reason: 'Transformer replacement',
      scheduledStartAt: '2026-11-10T10:00:00.000Z',
      scheduledEndAt: '2026-11-10T14:00:00.000Z',
      affectedAreaIds: [], // invalid: empty
    };

    const result = createPlannedOutageSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    expect(result.error.errors[0].message).toContain('At least one affected area');
  });

  it('emergency outage validates actualStartAt and estimatedRestorationAt', () => {
    const validEmergency = {
      title: '11kV Feeder Cable Breakdown',
      departmentId: '11111111-1111-1111-1111-111111111111',
      reason: 'Short circuit flashover',
      priority: 'CRITICAL',
      actualStartAt: '2026-11-05T12:00:00.000Z',
      estimatedRestorationAt: '2026-11-05T16:00:00.000Z',
      affectedAreaIds: ['22222222-2222-2222-2222-222222222222'],
    };

    const result = createEmergencyOutageSchema.safeParse(validEmergency);
    expect(result.success).toBe(true);
  });
});

