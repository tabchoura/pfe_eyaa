import { connectDB } from './config/db';
import { logger } from './config/logger';
import { User } from './modules/users/user.model';
import { EmployeeProfile } from './modules/employees/employee.model';

const seed = async () => {
  await connectDB();
  logger.info('Seeding database...');

  await User.deleteMany({});
  await EmployeeProfile.deleteMany({});

  // Admin
  const admin = await User.create({
    email: 'admin@epms.dev',
    password: 'Admin@1234',
    role: 'admin',
  });
  await EmployeeProfile.create({
    userId: admin._id,
    employeeCode: 'EMP-0001',
    firstName: 'System',
    lastName: 'Admin',
    department: 'IT',
    position: 'System Administrator',
    hireDate: new Date('2020-01-01'),
    salary: 0,
  });

  // Manager
  const manager = await User.create({
    email: 'manager@epms.dev',
    password: 'Manager@1234',
    role: 'manager',
  });
  await EmployeeProfile.create({
    userId: manager._id,
    employeeCode: 'EMP-0002',
    firstName: 'Jane',
    lastName: 'Smith',
    department: 'Engineering',
    position: 'Engineering Manager',
    hireDate: new Date('2021-03-15'),
    salary: 8000,
  });

  // Employee
  const employee = await User.create({
    email: 'employee@epms.dev',
    password: 'Employee@1234',
    role: 'employee',
  });
  await EmployeeProfile.create({
    userId: employee._id,
    managerId: manager._id,
    employeeCode: 'EMP-0003',
    firstName: 'John',
    lastName: 'Doe',
    department: 'Engineering',
    position: 'Software Engineer',
    hireDate: new Date('2022-06-01'),
    salary: 5000,
    skills: ['TypeScript', 'React', 'Node.js'],
  });

  logger.info('✅ Seed complete');
  logger.info('  admin@epms.dev    / Admin@1234');
  logger.info('  manager@epms.dev  / Manager@1234');
  logger.info('  employee@epms.dev / Employee@1234');
  process.exit(0);
};

seed().catch((err) => {
  logger.error('Seed failed:', err);
  process.exit(1);
});
