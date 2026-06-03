import { EmployeeProfile } from '../modules/employees/employee.model';

export const generateEmployeeCode = async (): Promise<string> => {
  const count = await EmployeeProfile.countDocuments();
  return `EMP-${String(count + 1).padStart(4, '0')}`;
};
