import { Request, Response, NextFunction } from 'express';
import { feedbackService } from './feedback.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const feedbackController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const feedback = await feedbackService.create(req.body, req.user!.userId);
      sendSuccess(res, feedback, 'Feedback submitted', 201);
    } catch (err) { next(err); }
  },

  async getForEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await feedbackService.getForEmployee(req.params.id, req.query as Record<string, unknown>);
      sendSuccess(res, result, 'Feedback retrieved');
    } catch (err) { next(err); }
  },

  async getMyFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await feedbackService.getMyFeedback(req.user!.userId, req.query as Record<string, unknown>);
      sendSuccess(res, result, 'My feedback retrieved');
    } catch (err) { next(err); }
  },
};
