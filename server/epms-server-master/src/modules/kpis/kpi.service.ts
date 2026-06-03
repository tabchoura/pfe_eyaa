import { kpiRepository } from './kpi.repository';
import { ApiError } from '../../utils/ApiError';
import { CreateKPIInput, UpdateKPIInput } from './kpi.schema';
import { EmployeeProfile } from '../employees/employee.model';

interface Metric { name: string; target: number; actual: number; weight: number }

const computeMetrics = (metrics: Metric[]) =>
  metrics.map((m) => ({
    ...m,
    score: parseFloat(((Math.min(m.actual / m.target, 1.5) * m.weight)).toFixed(2)),
  }));

const computeTotal = (metrics: Metric[]) =>
  parseFloat(
    metrics
      .reduce((sum, m) => sum + Math.min(m.actual / m.target, 1.5) * m.weight, 0)
      .toFixed(2)
  );

export const kpiService = {
  async getAll(query: Record<string, unknown>) {
    return kpiRepository.findAll(query);
  },

  async getById(id: string) {
    const kpi = await kpiRepository.findById(id);
    if (!kpi) throw new ApiError(404, 'KPI record not found');
    return kpi;
  },

  async create(input: CreateKPIInput, reviewerId: string) {
    return kpiRepository.create({
      employeeId: input.employeeId,
      reviewerId,
      period: input.period,
      periodStart: new Date(input.periodStart),
      periodEnd: new Date(input.periodEnd),
      metrics: computeMetrics(input.metrics),
      totalScore: computeTotal(input.metrics),
      managerComment: input.managerComment,
    });
  },

  async update(id: string, input: UpdateKPIInput) {
    const existing = await kpiRepository.findById(id);
    if (!existing) throw new ApiError(404, 'KPI record not found');
    if (existing.isFinalized) throw new ApiError(400, 'Cannot modify a finalized KPI');

    const data: Record<string, unknown> = { ...input };
    if (input.metrics) {
      data.metrics = computeMetrics(input.metrics);
      data.totalScore = computeTotal(input.metrics);
    }

    return kpiRepository.update(id, data);
  },

  async getMyKPIs(userId: string, query: Record<string, unknown>) {
    const profile = await EmployeeProfile.findOne({ userId });
    if (!profile) throw new ApiError(404, 'Employee profile not found');
    return kpiRepository.findByEmployeeId(profile._id.toString(), query);
  },

  async getEmployeeTrend(employeeId: string) {
    return kpiRepository.getEmployeeTrend(employeeId);
  },
};
