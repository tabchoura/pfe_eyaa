import { Request, Response, NextFunction } from 'express';
import { bonusService } from './bonus.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const bonusController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await bonusService.getAll(req.query as Record<string, unknown>);
      sendSuccess(res, result, 'Records retrieved');
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await bonusService.create(req.body, req.user!.userId);
      sendSuccess(res, record, 'Record created', 201);
    } catch (err) { next(err); }
  },

  async getForEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await bonusService.getForEmployee(req.params.id, req.query as Record<string, unknown>);
      sendSuccess(res, result, 'Employee records retrieved');
    } catch (err) { next(err); }
  },

  async acknowledge(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await bonusService.acknowledge(req.params.id);
      sendSuccess(res, record, 'Acknowledged');
    } catch (err) { next(err); }
  },
};
