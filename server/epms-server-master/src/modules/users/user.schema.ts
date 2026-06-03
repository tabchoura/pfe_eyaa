import { z } from 'zod';

export const updateUserSchema = z.object({
  email: z.string().email().optional(),
  role: z.enum(['admin', 'manager', 'employee']).optional(),
  isActive: z.boolean().optional(),
}).strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
