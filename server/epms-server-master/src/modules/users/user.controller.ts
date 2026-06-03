import { Request, Response, NextFunction } from 'express';
import { userService } from './user.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const userController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getAll(req.query as Record<string, unknown>);
      sendSuccess(res, result, 'Users retrieved');
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.getById(req.params.id);
      sendSuccess(res, user, 'User retrieved');
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.update(req.params.id, req.body, req.user!.userId, req.user!.role);
      sendSuccess(res, user, 'User updated');
    } catch (err) { next(err); }
  },

  async deactivate(req: Request, res: Response, next: NextFunction) {
    try {
      await userService.deactivate(req.params.id);
      sendSuccess(res, null, 'User deactivated');
    } catch (err) { next(err); }
  },
};
