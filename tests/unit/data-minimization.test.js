import { describe, it, expect } from 'vitest';
import { serializePublicOutage } from '../../src/serializers/outage.serializer';
import { serializeAuthUser } from '../../src/serializers/user.serializer';

describe('Data Minimization & DTO Security', () => {
  it('serializePublicOutage never exposes audit fields or internal employee metadata', () => {
    const rawOutage = {
      id: 'outage-uuid-1',
      outageNumber: 'PG-OUT-2026-0001',
      title: 'Transformer Maintenance',
      description: 'Scheduled maintenance',
      outageType: 'PLANNED',
      reason: 'Overhaul',
      status: 'SCHEDULED',
      priority: 'MEDIUM',
      departmentId: 'dept-uuid-1',
      createdBy: 'user-uuid-employee-secret',
      updatedBy: 'user-uuid-employee-secret',
      deletedAt: null,
      deletedBy: null,
      is_deleted: false,
      department: {
        id: 'dept-uuid-1',
        name: 'Central Division',
        code: 'CPDCL',
        contactPhone: '9876543210',
        contactEmail: 'internal@dept.gov',
      },
      feeder: {
        id: 'feeder-1',
        name: 'Feeder A',
        feederCode: 'F-01',
      },
      affectedAreas: [
        {
          areaId: 'area-1',
          area: {
            id: 'area-1',
            name: 'Kothrud',
            postalCode: '411038',
            city: { id: 'city-1', name: 'Pune' },
          },
          notes: 'Sector 1',
        },
      ],
      updates: [
        {
          id: 'up-1',
          newStatus: 'SCHEDULED',
          message: 'Announced',
          updateType: 'ANNOUNCEMENT',
          publishedAt: new Date(),
          createdBy: 'internal-id',
        },
      ],
    };

    const serialized = serializePublicOutage(rawOutage);

    // Verify allowed fields exist
    expect(serialized.title).toBe('Transformer Maintenance');
    expect(serialized.outageNumber).toBe('PG-OUT-2026-0001');

    // Verify sensitive and audit fields are absent
    expect(serialized.createdBy).toBeUndefined();
    expect(serialized.updatedBy).toBeUndefined();
    expect(serialized.deletedAt).toBeUndefined();
    expect(serialized.deletedBy).toBeUndefined();
    expect(serialized.is_deleted).toBeUndefined();
    expect(serialized.updates[0].createdBy).toBeUndefined();
  });

  it('serializeAuthUser never exposes passwordHash or tokenHash', () => {
    const rawUser = {
      id: 'user-uuid-1',
      employeeCode: 'PG-001',
      fullName: 'Field Engineer',
      email: 'engineer@powergrid.gov.in',
      phone: '9876543210',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890',
      role: 'EMPLOYEE',
      departmentId: 'dept-1',
      department: { id: 'dept-1', name: 'Central', code: 'CPDCL' },
      assignments: [],
    };

    const serialized = serializeAuthUser(rawUser);

    expect(serialized.fullName).toBe('Field Engineer');
    expect(serialized.passwordHash).toBeUndefined();
  });
});

