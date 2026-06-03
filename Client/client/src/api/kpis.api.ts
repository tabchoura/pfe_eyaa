import api from './axios';
import type { ApiResponse, KPI, PaginatedResponse } from '@/types';

export const kpisApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<KPI>>>('/kpis', { params }),

  getMine: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<KPI>>>('/kpis/mine', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<KPI>>(`/kpis/${id}`),

  getTrend: (employeeId: string) =>
    api.get<ApiResponse<KPI[]>>(`/kpis/trend/${employeeId}`),

  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<KPI>>('/kpis', data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put<ApiResponse<KPI>>(`/kpis/${id}`, data),
};
