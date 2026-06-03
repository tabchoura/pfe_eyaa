import { z } from 'zod';

export const createLeaveSchema = z.object({
  type: z.enum(['annual', 'sick', 'maternity', 'paternity', 'unpaid', 'other']),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(10).max(500),
});

export const updateLeaveStatusSchema = z.object({
  status: z.enum(['approved', 'rejected', 'cancelled']),
  rejectionNote: z.string().max(500).optional(),
});

export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;
export type UpdateLeaveStatusInput = z.infer<typeof updateLeaveStatusSchema>;
