import { Leave } from './leave.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const leaveRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};

    if (query.employeeId) filter.employeeId = query.employeeId;
    if (query.status) filter.status = query.status;
    if (query.type) filter.type = query.type;

    const [data, total] = await Promise.all([
      Leave.find(filter)
        .populate('employeeId', 'firstName lastName employeeCode department')
        .populate('approvedBy', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Leave.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async findById(id: string) {
    return Leave.findById(id);
  },

  async create(data: Record<string, unknown>) {
    return Leave.create(data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return Leave.findByIdAndUpdate(id, data, { new: true });
  },
};
