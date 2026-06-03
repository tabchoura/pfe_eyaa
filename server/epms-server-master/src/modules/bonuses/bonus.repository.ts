import { BonusSanction } from './bonus.model';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';

export const bonusRepository = {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter: Record<string, unknown> = {};
    if (query.employeeId) filter.employeeId = query.employeeId;
    if (query.type) filter.type = query.type;

    const [data, total] = await Promise.all([
      BonusSanction.find(filter)
        .populate('employeeId', 'firstName lastName employeeCode department')
        .populate('issuedBy', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ effectiveDate: -1 }),
      BonusSanction.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async findByEmployee(employeeId: string, query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { employeeId };

    const [data, total] = await Promise.all([
      BonusSanction.find(filter)
        .populate('issuedBy', 'email')
        .skip(skip)
        .limit(limit)
        .sort({ effectiveDate: -1 }),
      BonusSanction.countDocuments(filter),
    ]);

    return buildPaginatedResponse(data, total, page, limit);
  },

  async create(data: Record<string, unknown>) {
    return BonusSanction.create(data);
  },

  async acknowledge(id: string) {
    return BonusSanction.findByIdAndUpdate(id, { isAcknowledged: true }, { new: true });
  },
};
