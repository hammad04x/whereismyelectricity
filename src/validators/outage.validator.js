const { z } = require('zod');

const createPlannedOutageSchema = z
  .object({
    title: z.string().min(5, 'Title must be at least 5 characters').max(150),
    description: z.string().max(1000).optional().nullable(),
    departmentId: z.string().uuid('Invalid department ID'),
    feederId: z.string().uuid('Invalid feeder ID').optional().nullable(),
    reason: z.string().min(3, 'Reason for shutdown is required').max(200),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
    scheduledStartAt: z.string().datetime({ message: 'Valid scheduled start time is required' }),
    scheduledEndAt: z.string().datetime({ message: 'Valid scheduled end time is required' }),
    estimatedRestorationAt: z
      .string()
      .datetime({ message: 'Valid estimated restoration time is required' })
      .optional()
      .nullable(),
    affectedAreaIds: z
      .array(z.string().uuid('Invalid Area UUID'))
      .min(1, 'At least one affected area must be selected'),
    publicMessage: z.string().max(500).optional().nullable(),
    publishImmediately: z.boolean().default(true),
  })
  .refine(
    (data) => new Date(data.scheduledEndAt) > new Date(data.scheduledStartAt),
    {
      message: 'Scheduled end time must be after scheduled start time',
      path: ['scheduledEndAt'],
    }
  );

const createEmergencyOutageSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().max(1000).optional().nullable(),
  departmentId: z.string().uuid('Invalid department ID'),
  feederId: z.string().uuid('Invalid feeder ID').optional().nullable(),
  reason: z.string().min(3, 'Emergency reason is required').max(200),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('HIGH'),
  actualStartAt: z.string().datetime({ message: 'Actual start time is required' }),
  estimatedRestorationAt: z
    .string()
    .datetime({ message: 'Estimated restoration time is required' }),
  affectedAreaIds: z
    .array(z.string().uuid('Invalid Area UUID'))
    .min(1, 'At least one affected area must be selected'),
  publicMessage: z.string().max(500).optional().nullable(),
});

const updateOutageStatusSchema = z.object({
  newStatus: z.enum([
    'SCHEDULED',
    'ACTIVE',
    'RESTORATION_ESTIMATED',
    'RESTORED',
    'CANCELLED',
  ]),
  message: z.string().min(3, 'Update message is required').max(500),
  newEstimatedRestorationAt: z.string().datetime().optional().nullable(),
});

const restoreOutageSchema = z.object({
  actualRestorationAt: z.string().datetime().optional(),
  message: z.string().min(3, 'Restoration update message is required').max(500),
});

const cancelOutageSchema = z.object({
  cancellationReason: z.string().min(3, 'Cancellation reason is required').max(300),
});

module.exports = {
  createPlannedOutageSchema,
  createEmergencyOutageSchema,
  updateOutageStatusSchema,
  restoreOutageSchema,
  cancelOutageSchema,
};

