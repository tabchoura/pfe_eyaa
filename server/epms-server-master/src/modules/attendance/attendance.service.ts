import { Attendance } from './attendance.model';
import { attendanceRepository } from './attendance.repository';
import { EmployeeProfile } from '../employees/employee.model';
import { ApiError } from '../../utils/ApiError';

export const attendanceService = {
  async clockIn(userId: string, notes?: string) {
    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee profile not found');

    const existing = await attendanceRepository.findTodayRecord(employee._id.toString());
    if (existing) throw new ApiError(409, 'Already clocked in today');

    const now = new Date();
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 15);

    return Attendance.create({
      employeeId: employee._id,
      date: now,
      clockIn: now,
      status: isLate ? 'late' : 'present',
      notes,
    });
  },

  async clockOut(userId: string, notes?: string) {
    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee profile not found');

    const record = await attendanceRepository.findTodayRecord(employee._id.toString());
    if (!record) throw new ApiError(404, 'No clock-in record found for today');
    if (record.clockOut) throw new ApiError(409, 'Already clocked out today');

    const now = new Date();
    const workHours = (now.getTime() - record.clockIn!.getTime()) / 3_600_000;
    const isOvertime = workHours > 8;

    record.clockOut = now;
    record.workHours = parseFloat(workHours.toFixed(2));
    record.isOvertime = isOvertime;
    record.overtimeHours = isOvertime ? parseFloat((workHours - 8).toFixed(2)) : 0;
    if (notes) record.notes = notes;

    return record.save();
  },

  async getAll(query: Record<string, unknown>) {
    return attendanceRepository.findAll(query);
  },

  async getMyAttendance(userId: string, query: Record<string, unknown>) {
    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee profile not found');
    return attendanceRepository.findAll({ ...query, employeeId: employee._id.toString() });
  },

  async getSummary(employeeId: string, year: number, month: number) {
    return attendanceRepository.getMonthlySummary(employeeId, year, month);
  },
};
