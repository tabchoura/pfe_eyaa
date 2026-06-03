import { Task } from './task.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const taskRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};

    if (query.assignedTo) filter.assignedTo = query.assignedTo;
    if (query.assignedBy) filter.assignedBy = query.assignedBy;
    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    if (query.overdue === 'true') {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $nin: ['done', 'cancelled'] };
    }
    if (query.search) {
      filter.title = { $regex: query.search, $options: 'i' };
    }

    const [data, total] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'firstName lastName employeeCode department')
        .populate('assignedBy', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Task.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async findById(id: string) {
    return Task.findById(id)
      .populate('assignedTo', 'firstName lastName employeeCode department')
      .populate('assignedBy', 'email');
  },

  async create(data: Record<string, unknown>) {
    return Task.create(data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return Task.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  async delete(id: string) {
    return Task.findByIdAndDelete(id);
  },
};
