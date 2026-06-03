import { KPI } from './kpi.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const kpiRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};

    if (query.employeeId) filter.employeeId = query.employeeId;
    if (query.period) filter.period = query.period;
    if (query.isFinalized !== undefined) filter.isFinalized = query.isFinalized === 'true';

    const [data, total] = await Promise.all([
      KPI.find(filter)
        .populate('employeeId', 'firstName lastName employeeCode department')
        .populate('reviewerId', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ periodStart: -1 }),
      KPI.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async findById(id: string) {
    return KPI.findById(id)
      .populate('employeeId', 'firstName lastName employeeCode department')
      .populate('reviewerId', 'email');
  },

  async create(data: Record<string, unknown>) {
    return KPI.create(data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return KPI.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  async findByEmployeeId(employeeId: string, query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = { employeeId };
    if (query.period) filter.period = query.period;
    if (query.isFinalized !== undefined) filter.isFinalized = query.isFinalized === 'true';

    const [data, total] = await Promise.all([
      KPI.find(filter)
        .populate('reviewerId', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ periodStart: -1 }),
      KPI.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async getEmployeeTrend(employeeId: string) {
    return KPI.find({ employeeId, isFinalized: true })
      .select('totalScore grade period periodStart periodEnd')
      .sort({ periodStart: -1 })
      .limit(12);
  },
};
