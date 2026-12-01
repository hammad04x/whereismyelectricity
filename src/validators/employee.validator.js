const { z } = require('zod');

const createEmployeeSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  email: z.string().email('Invalid email address'),
  employeeCode: z.string().min(2, 'Employee code is required').max(50),
  phone: z.string().min(7, 'Valid phone number is required').max(20),
  role: z.enum(['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'EMPLOYEE']),
  departmentId: z.string().uuid('Invalid department ID'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  assignedAreaIds: z.array(z.string().uuid()).default([]),
  feederId: z.string().uuid().optional().nullable(),
});

module.exports = {
  createEmployeeSchema,
};

