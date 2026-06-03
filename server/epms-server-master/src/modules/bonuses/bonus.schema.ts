import { z } from 'zod';

export const createBonusSanctionSchema = z.object({
  employeeId: z.string(),
  type: z.enum(['bonus', 'sanction']),
  reason: z.enum(['performance', 'attendance', 'behaviour', 'project_completion', 'policy_violation', 'other']),
  amount: z.number().min(0).optional(),
  deductionAmount: z.number().min(0).optional(),
  description: z.string().min(10).max(1000),
  effectiveDate: z.string(),
  linkedKpiId: z.string().optional(),
});

export type CreateBonusSanctionInput = z.infer<typeof createBonusSanctionSchema>;
