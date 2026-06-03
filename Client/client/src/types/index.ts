export type UserRole = 'admin' | 'manager' | 'employee';
export type EmploymentStatus = 'active' | 'on_leave' | 'terminated' | 'probation';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half_day' | 'remote';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type LeaveType = 'annual' | 'sick' | 'maternity' | 'paternity' | 'unpaid' | 'other';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type KPIPeriod = 'monthly' | 'quarterly' | 'annual';
export type SentimentTag = 'positive' | 'neutral' | 'needs_improvement';
export type BonusSanctionType = 'bonus' | 'sanction';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface EmployeeProfile {
  _id: string;
  userId: { _id: string; email: string; role: UserRole; isActive: boolean };
  managerId?: { _id: string; email: string };
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  gender?: string;
  dateOfBirth?: string;
  phone?: string;
  avatarUrl?: string;
  department: string;
  position: string;
  hireDate: string;
  employmentStatus: EmploymentStatus;
  salary: number;
  annualLeaveBalance: number;
  sickLeaveBalance: number;
  skills: string[];
  createdAt: string;
}

export interface Attendance {
  _id: string;
  employeeId: { _id: string; firstName: string; lastName: string; employeeCode: string; department: string };
  date: string;
  clockIn?: string;
  clockOut?: string;
  workHours?: number;
  status: AttendanceStatus;
  isOvertime: boolean;
  overtimeHours: number;
  notes?: string;
  createdAt: string;
}

export interface Leave {
  _id: string;
  employeeId: { _id: string; firstName: string; lastName: string; employeeCode: string; department: string };
  approvedBy?: { _id: string; email: string };
  type: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: LeaveStatus;
  reason: string;
  rejectionNote?: string;
  createdAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  assignedTo: { _id: string; firstName: string; lastName: string; employeeCode: string; department: string };
  assignedBy: { _id: string; email: string };
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  completedAt?: string;
  tags: string[];
  estimatedHours?: number;
  actualHours?: number;
  createdAt: string;
}

export interface KPIMetric {
  name: string;
  target: number;
  actual: number;
  weight: number;
  score: number;
}

export interface KPI {
  _id: string;
  employeeId: { _id: string; firstName: string; lastName: string; employeeCode: string; department: string };
  reviewerId: { _id: string; email: string };
  period: KPIPeriod;
  periodStart: string;
  periodEnd: string;
  metrics: KPIMetric[];
  totalScore: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  managerComment?: string;
  isFinalized: boolean;
  createdAt: string;
}

export interface Feedback {
  _id: string;
  fromUserId: { _id: string; email: string; role: UserRole };
  toEmployeeId: string;
  type: string;
  sentiment: SentimentTag;
  message: string;
  isPrivate: boolean;
  createdAt: string;
}

export interface BonusSanction {
  _id: string;
  employeeId: { _id: string; firstName: string; lastName: string; employeeCode: string };
  issuedBy: { _id: string; email: string };
  type: BonusSanctionType;
  reason: string;
  amount?: number;
  deductionAmount?: number;
  description: string;
  effectiveDate: string;
  isAcknowledged: boolean;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface DashboardData {
  overview: { totalEmployees: number; activeEmployees: number; pendingLeaves: number };
  byDepartment: { _id: string; count: number }[];
  attendance: { _id: AttendanceStatus; count: number }[];
  tasks: { _id: TaskStatus; count: number }[];
  kpi: { avgScore: number; count: number };
  kpiGradeDistribution: { _id: string; count: number }[];
  monthlyKpiTrend: { _id: { year: number; month: number }; avgScore: number; count: number }[];
}
