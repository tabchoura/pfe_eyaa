import { Request, Response, NextFunction } from 'express';
import { notificationService } from './notification.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const notificationController = {
  async getNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, role } = req.user!;
      const data = await notificationService.getForUser(userId, role);
      sendSuccess(res, data, 'Notifications retrieved');
    } catch (err) { next(err); }
  },
};
