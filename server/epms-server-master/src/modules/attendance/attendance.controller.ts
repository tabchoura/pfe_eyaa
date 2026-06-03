import { Request, Response, NextFunction } from 'express';
import { attendanceService } from './attendance.service';
import { sendSuccess } from '../../utils/ApiResponse';

export const attendanceController = {
  async clockIn(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await attendanceService.clockIn(req.user!.userId, req.body.notes);
      sendSuccess(res, record, 'Clocked in successfully', 201);
    } catch (err) { next(err); }
  },

  async clockOut(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await attendanceService.clockOut(req.user!.userId, req.body.notes);
      sendSuccess(res, record, 'Clocked out successfully');
    } catch (err) { next(err); }
  },

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await attendanceService.getAll(req.query as Record<string, unknown>);
      sendSuccess(res, result, 'Attendance records retrieved');
    } catch (err) { next(err); }
  },

  async getMyAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await attendanceService.getMyAttendance(req.user!.userId, req.query as Record<string, unknown>);
      sendSuccess(res, result, 'My attendance retrieved');
    } catch (err) { next(err); }
  },

  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const year = parseInt(String(req.query.year)) || new Date().getFullYear();
      const month = parseInt(String(req.query.month)) || new Date().getMonth() + 1;
      const result = await attendanceService.getSummary(req.params.employeeId, year, month);
      sendSuccess(res, result, 'Attendance summary retrieved');
    } catch (err) { next(err); }
  },
};
