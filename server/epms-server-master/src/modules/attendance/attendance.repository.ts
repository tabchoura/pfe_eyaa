import mongoose from 'mongoose';
import { Attendance } from './attendance.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';
import { startOfDay, endOfDay } from '../../utils/dateUtils';

export const attendanceRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};

    if (query.employeeId) filter.employeeId = query.employeeId;
    if (query.status) filter.status = query.status;
    if (query.from || query.to) {
      const dateFilter: Record<string, Date> = {};
      if (query.from) dateFilter.$gte = new Date(String(query.from));
      if (query.to) dateFilter.$lte = new Date(String(query.to));
      filter.date = dateFilter;
    }

    const [data, total] = await Promise.all([
      Attendance.find(filter)
        .populate('employeeId', 'firstName lastName employeeCode department')
        .skip(skip)
        .limit(limit)
        .sort({ date: -1 }),
      Attendance.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async findTodayRecord(employeeId: string) {
    const today = new Date();
    return Attendance.findOne({
      employeeId,
      date: { $gte: startOfDay(today), $lte: endOfDay(today) },
    });
  },

  async getMonthlySummary(employeeId: string, year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    return Attendance.aggregate([
      {
        $match: {
          employeeId: new mongoose.Types.ObjectId(employeeId),
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalHours: { $sum: '$workHours' },
        },
      },
    ]);
  },
};
