import { leaveRepository } from './leave.repository';
import { EmployeeProfile } from '../employees/employee.model';
import { ApiError } from '../../utils/ApiError';
import { calculateWorkdays } from '../../utils/dateUtils';
import { CreateLeaveInput, UpdateLeaveStatusInput } from './leave.schema';

export const leaveService = {
  async create(userId: string, input: CreateLeaveInput) {
    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee profile not found');

    const startDate = new Date(input.startDate);
    const endDate = new Date(input.endDate);
    if (endDate < startDate) throw new ApiError(400, 'End date must be after start date');

    const totalDays = calculateWorkdays(startDate, endDate);

    if (input.type === 'annual' && employee.annualLeaveBalance < totalDays) {
      throw new ApiError(400, `Insufficient annual leave balance. Available: ${employee.annualLeaveBalance} days`);
    }
    if (input.type === 'sick' && employee.sickLeaveBalance < totalDays) {
      throw new ApiError(400, `Insufficient sick leave balance. Available: ${employee.sickLeaveBalance} days`);
    }

    return leaveRepository.create({
      employeeId: employee._id,
      type: input.type,
      startDate,
      endDate,
      totalDays,
      reason: input.reason,
    });
  },

  async getAll(query: Record<string, unknown>) {
    return leaveRepository.findAll(query);
  },

  async getMyLeaves(userId: string, query: Record<string, unknown>) {
    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee profile not found');
    return leaveRepository.findAll({ ...query, employeeId: employee._id.toString() });
  },

  async updateStatus(id: string, input: UpdateLeaveStatusInput, approverId: string) {
    const leave = await leaveRepository.findById(id);
    if (!leave) throw new ApiError(404, 'Leave request not found');
    if (leave.status !== 'pending') throw new ApiError(400, 'Leave request is no longer pending');

    const updated = await leaveRepository.update(id, {
      status: input.status,
      approvedBy: approverId,
      rejectionNote: input.rejectionNote,
    });

    if (input.status === 'approved' && (leave.type === 'annual' || leave.type === 'sick')) {
      const field = leave.type === 'sick' ? 'sickLeaveBalance' : 'annualLeaveBalance';
      await EmployeeProfile.findByIdAndUpdate(leave.employeeId, {
        $inc: { [field]: -leave.totalDays },
      });
    }

    return updated;
  },
};
