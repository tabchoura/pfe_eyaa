import { feedbackRepository } from './feedback.repository';
import { EmployeeProfile } from '../employees/employee.model';
import { ApiError } from '../../utils/ApiError';
import { CreateFeedbackInput } from './feedback.schema';

export const feedbackService = {
  async create(input: CreateFeedbackInput, fromUserId: string) {
    const employee = await EmployeeProfile.findById(input.toEmployeeId);
    if (!employee) throw new ApiError(404, 'Employee not found');
    return feedbackRepository.create({ ...input, fromUserId });
  },

  async getForEmployee(employeeId: string, query: Record<string, unknown>) {
    return feedbackRepository.findByEmployee(employeeId, query, true);
  },

  async getMyFeedback(userId: string, query: Record<string, unknown>) {
    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee profile not found');
    return feedbackRepository.findByEmployee(employee._id.toString(), query, false);
  },
};
