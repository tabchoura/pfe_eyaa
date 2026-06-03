import { bonusRepository } from './bonus.repository';
import { EmployeeProfile } from '../employees/employee.model';
import { ApiError } from '../../utils/ApiError';
import { CreateBonusSanctionInput } from './bonus.schema';

export const bonusService = {
  async getAll(query: Record<string, unknown>) {
    return bonusRepository.findAll(query);
  },

  async create(input: CreateBonusSanctionInput, issuedBy: string) {
    const employee = await EmployeeProfile.findById(input.employeeId);
    if (!employee) throw new ApiError(404, 'Employee not found');

    return bonusRepository.create({
      ...input,
      effectiveDate: new Date(input.effectiveDate),
      issuedBy,
    });
  },

  async getForEmployee(employeeId: string, query: Record<string, unknown>) {
    return bonusRepository.findByEmployee(employeeId, query);
  },

  async acknowledge(id: string) {
    const record = await bonusRepository.acknowledge(id);
    if (!record) throw new ApiError(404, 'Record not found');
    return record;
  },
};
