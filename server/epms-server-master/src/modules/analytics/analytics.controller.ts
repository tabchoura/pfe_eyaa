import { Request, Response, NextFunction } from 'express';
import { analyticsService } from './analytics.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const analyticsController = {
  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getDashboard();
      sendSuccess(res, data, 'Dashboard data retrieved');
    } catch (err) { next(err); }
  },

  async getTeamAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const managerId = req.user!.role === 'manager' ? req.user!.userId : req.params.managerId;
      const data = await analyticsService.getTeamAnalytics(managerId);
      sendSuccess(res, data, 'Team analytics retrieved');
    } catch (err) { next(err); }
  },

  async getEmployeeAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getEmployeeAnalytics(req.params.id);
      sendSuccess(res, data, 'Employee analytics retrieved');
    } catch (err) { next(err); }
  },

  async getAISummary(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getAISummary(req.params.id);
      sendSuccess(res, data, 'AI summary generated');
    } catch (err) { next(err); }
  },
};
