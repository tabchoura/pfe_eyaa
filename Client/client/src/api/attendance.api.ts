import api from './axios';
import type { ApiResponse, Attendance, PaginatedResponse } from '@/types';

export const attendanceApi = {
  clockIn: (notes?: string) =>
    api.post<ApiResponse<Attendance>>('/attendance/clock-in', { notes }),

  clockOut: (notes?: string) =>
    api.post<ApiResponse<Attendance>>('/attendance/clock-out', { notes }),

  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Attendance>>>('/attendance', { params }),

  getMine: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Attendance>>>('/attendance/me', { params }),

  getSummary: (employeeId: string, year: number, month: number) =>
    api.get<ApiResponse<{ _id: string; count: number; totalHours: number }[]>>(
      `/attendance/summary/${employeeId}`,
      { params: { year, month } }
    ),
};
