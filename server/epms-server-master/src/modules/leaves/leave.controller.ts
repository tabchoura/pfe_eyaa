import { Request, Response, NextFunction } from 'express';
import { leaveService } from './leave.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const leaveController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const leave = await leaveService.create(req.user!.userId, req.body);
      sendSuccess(res, leave, 'Leave request submitted', 201);
    } catch (err) { next(err); }
  },

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await leaveService.getAll(req.query as Record<string, unknown>);
      sendSuccess(res, result, 'Leave requests retrieved');
    } catch (err) { next(err); }
  },

  async getMyLeaves(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await leaveService.getMyLeaves(req.user!.userId, req.query as Record<string, unknown>);
      sendSuccess(res, result, 'My leave requests retrieved');
    } catch (err) { next(err); }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const leave = await leaveService.updateStatus(req.params.id, req.body, req.user!.userId);
      sendSuccess(res, leave, 'Leave request updated');
    } catch (err) { next(err); }
  },
};
