import api from './axios';
import type { ApiResponse, DashboardData } from '@/types';

export const analyticsApi = {
  getDashboard: () =>
    api.get<ApiResponse<DashboardData>>('/analytics/dashboard'),

  getTeam: (managerId: string) =>
    api.get<ApiResponse<Record<string, unknown>>>(`/analytics/team/${managerId}`),

  getEmployee: (id: string) =>
    api.get<ApiResponse<Record<string, unknown>>>(`/analytics/employee/${id}`),

  getAISummary: (employeeId: string) =>
    api.get<ApiResponse<{ summary: string }>>(`/analytics/ai-summary/${employeeId}`),
};
