import { Request, Response, NextFunction } from 'express';
import { kpiService } from './kpi.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const kpiController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await kpiService.getAll(req.query as Record<string, unknown>);
      sendSuccess(res, result, 'KPI records retrieved');
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const kpi = await kpiService.getById(req.params.id);
      sendSuccess(res, kpi, 'KPI record retrieved');
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const kpi = await kpiService.create(req.body, req.user!.userId);
      sendSuccess(res, kpi, 'KPI created', 201);
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const kpi = await kpiService.update(req.params.id, req.body);
      sendSuccess(res, kpi, 'KPI updated');
    } catch (err) { next(err); }
  },

  async getMyKPIs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await kpiService.getMyKPIs(req.user!.userId, req.query as Record<string, unknown>);
      sendSuccess(res, result, 'My KPI reviews retrieved');
    } catch (err) { next(err); }
  },

  async getTrend(req: Request, res: Response, next: NextFunction) {
    try {
      const trend = await kpiService.getEmployeeTrend(req.params.employeeId);
      sendSuccess(res, trend, 'KPI trend retrieved');
    } catch (err) { next(err); }
  },
};
