import { z } from 'zod';

const metricSchema = z.object({
  name: z.string().min(1),
  target: z.number().min(1).max(1000),
  actual: z.number().min(0),
  weight: z.number().min(1).max(100),
});

export const createKPISchema = z
  .object({
    employeeId: z.string(),
    period: z.enum(['monthly', 'quarterly', 'annual']),
    periodStart: z.string(),
    periodEnd: z.string(),
    metrics: z.array(metricSchema).min(1).max(10),
    managerComment: z.string().max(2000).optional(),
  })
  .refine(
    (data) => {
      const total = data.metrics.reduce((sum, m) => sum + m.weight, 0);
      return Math.abs(total - 100) < 0.01;
    },
    { message: 'Metric weights must sum to 100' }
  );

export const updateKPISchema = z.object({
  metrics: z.array(metricSchema).min(1).max(10).optional(),
  managerComment: z.string().max(2000).optional(),
  isFinalized: z.boolean().optional(),
});

export type CreateKPIInput = z.infer<typeof createKPISchema>;
export type UpdateKPIInput = z.infer<typeof updateKPISchema>;
