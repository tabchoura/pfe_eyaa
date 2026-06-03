import { z } from 'zod';

export const createEmployeeSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['manager', 'employee']).default('employee'),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  gender: z.enum(['male', 'female', 'other']).optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().min(1),
  position: z.string().min(1),
  hireDate: z.string(),
  salary: z.number().min(0),
  managerId: z.string().optional(),
  skills: z.array(z.string()).optional(),
  annualLeaveBalance: z.number().optional(),
  sickLeaveBalance: z.number().optional(),
});

export const updateEmployeeSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  phone: z.string().optional(),
  avatarUrl: z.string().optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  salary: z.number().min(0).optional(),
  managerId: z.string().optional(),
  skills: z.array(z.string()).optional(),
  employmentStatus: z.enum(['active', 'on_leave', 'terminated', 'probation']).optional(),
  annualLeaveBalance: z.number().optional(),
  sickLeaveBalance: z.number().optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
