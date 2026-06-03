import { EmployeeProfile, IEmployeeProfile } from './employee.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const employeeRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};

    if (query.department) filter.department = query.department;
    if (query.employmentStatus) filter.employmentStatus = query.employmentStatus;
    if (query.managerId) filter.managerId = query.managerId;
    if (query.search) {
      filter.$or = [
        { firstName: { $regex: query.search, $options: 'i' } },
        { lastName: { $regex: query.search, $options: 'i' } },
        { employeeCode: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      EmployeeProfile.find(filter)
        .populate('userId', 'email role isActive')
        .populate('managerId', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      EmployeeProfile.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async findById(id: string) {
    return EmployeeProfile.findById(id)
      .populate('userId', 'email role isActive lastLogin')
      .populate('managerId', 'email');
  },

  async findByUserId(userId: string) {
    return EmployeeProfile.findOne({ userId });
  },

  async update(id: string, data: Partial<IEmployeeProfile>) {
    return EmployeeProfile.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  async getByDepartment() {
    return EmployeeProfile.aggregate([
      { $match: { employmentStatus: { $ne: 'terminated' } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
  },
};
