import { Request, Response, NextFunction } from 'express';
import { employeeService } from './employee.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const employeeController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await employeeService.getAll(req.query as Record<string, unknown>, req.user!);
      sendSuccess(res, result, 'Employees retrieved');
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const employee = await employeeService.getById(req.params.id, req.user!);
      sendSuccess(res, employee, 'Employee retrieved');
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const employee = await employeeService.create(req.body);
      sendSuccess(res, employee, 'Employee created', 201);
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const employee = await employeeService.update(req.params.id, req.body);
      sendSuccess(res, employee, 'Employee updated');
    } catch (err) { next(err); }
  },

  async analyzeCv(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) throw new Error('No PDF file uploaded');
      const result = await employeeService.analyzeCv(req.file.buffer);
      sendSuccess(res, result, 'CV analyzed');
    } catch (err) { next(err); }
  },
};
