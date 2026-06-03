import { taskRepository } from './task.repository';
import { EmployeeProfile } from '../employees/employee.model';
import { ApiError } from '../../utils/ApiError';
import { CreateTaskInput, UpdateTaskInput, UpdateTaskStatusInput } from './task.schema';

export const taskService = {
  async getAll(query: Record<string, unknown>, requestUser: { userId: string; role: string }) {
    if (requestUser.role === 'employee') {
      const employee = await EmployeeProfile.findOne({ userId: requestUser.userId });
      if (!employee) throw new ApiError(404, 'Employee not found');
      query = { ...query, assignedTo: employee._id.toString() };
    }
    return taskRepository.findAll(query);
  },

  async getById(id: string) {
    const task = await taskRepository.findById(id);
    if (!task) throw new ApiError(404, 'Task not found');
    return task;
  },

  async create(input: CreateTaskInput, assignedByUserId: string) {
    return taskRepository.create({
      ...input,
      dueDate: new Date(input.dueDate),
      assignedBy: assignedByUserId,
      tags: input.tags || [],
      attachments: input.attachments || [],
    });
  },

  async update(id: string, input: UpdateTaskInput) {
    const data: Record<string, unknown> = { ...input };
    if (input.dueDate) data.dueDate = new Date(input.dueDate);

    const task = await taskRepository.update(id, data);
    if (!task) throw new ApiError(404, 'Task not found');
    return task;
  },

  async updateStatus(id: string, input: UpdateTaskStatusInput, userId: string) {
    const task = await taskRepository.findById(id);
    if (!task) throw new ApiError(404, 'Task not found');

    const employee = await EmployeeProfile.findOne({ userId });
    if (!employee) throw new ApiError(404, 'Employee not found');

    if ((task.assignedTo as { _id: { toString(): string } })._id.toString() !== employee._id.toString()) {
      throw new ApiError(403, 'You can only update your own tasks');
    }

    const update: Record<string, unknown> = { status: input.status };
    if (input.status === 'done') update.completedAt = new Date();
    if (input.actualHours !== undefined) update.actualHours = input.actualHours;

    return taskRepository.update(id, update);
  },

  async delete(id: string) {
    const task = await taskRepository.delete(id);
    if (!task) throw new ApiError(404, 'Task not found');
  },
};
