import { User, IUser } from './user.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const userRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';

    const [data, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);
    return buildPaginatedResponse(data, total, page, limit);
  },

  async findById(id: string) {
    return User.findById(id);
  },

  async update(id: string, data: Partial<IUser>) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  async deactivate(id: string) {
    return User.findByIdAndUpdate(id, { isActive: false }, { new: true });
  },
};
