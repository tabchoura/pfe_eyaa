import { Feedback } from './feedback.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const feedbackRepository = {
  async findByEmployee(
    employeeId: string,
    query: Record<string, unknown>,
    includePrivate = true
  ) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = { toEmployeeId: employeeId };
    if (!includePrivate) filter.isPrivate = false;

    const [data, total] = await Promise.all([
      Feedback.find(filter)
        .populate('fromUserId', 'email role')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Feedback.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async create(data: Record<string, unknown>) {
    return Feedback.create(data);
  },
};
