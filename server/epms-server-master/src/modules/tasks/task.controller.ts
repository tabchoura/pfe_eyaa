import { Request, Response, NextFunction } from 'express';
import { taskService } from './task.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const taskController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await taskService.getAll(req.query as Record<string, unknown>, req.user!);
      sendSuccess(res, result, 'Tasks retrieved');
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.getById(req.params.id);
      sendSuccess(res, task, 'Task retrieved');
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.create(req.body, req.user!.userId);
      sendSuccess(res, task, 'Task created', 201);
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.update(req.params.id, req.body);
      sendSuccess(res, task, 'Task updated');
    } catch (err) { next(err); }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.updateStatus(req.params.id, req.body, req.user!.userId);
      sendSuccess(res, task, 'Task status updated');
    } catch (err) { next(err); }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await taskService.delete(req.params.id);
      sendSuccess(res, null, 'Task deleted');
    } catch (err) { next(err); }
  },
};
