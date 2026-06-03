import { z } from 'zod';

export const createFeedbackSchema = z.object({
  toEmployeeId: z.string(),
  type: z.enum(['performance', 'behaviour', 'technical', 'general']),
  sentiment: z.enum(['positive', 'neutral', 'needs_improvement']),
  message: z.string().min(10).max(2000),
  isPrivate: z.boolean().default(false),
  linkedKpiId: z.string().optional(),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
