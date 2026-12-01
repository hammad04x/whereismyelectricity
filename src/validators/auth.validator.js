const { z } = require('zod');

const loginSchema = z.object({
  identifier: z
    .string()
    .min(3, 'Email or employee code is required')
    .max(100, 'Identifier is too long'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
});

module.exports = {
  loginSchema,
};

