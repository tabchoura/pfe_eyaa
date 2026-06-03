import api from './axios';
import type { ApiResponse, Leave, PaginatedResponse } from '@/types';

export const leavesApi = {
  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<Leave>>('/leaves', data),

  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Leave>>>('/leaves', { params }),

  getMine: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Leave>>>('/leaves/me', { params }),

  updateStatus: (id: string, status: string, rejectionNote?: string) =>
    api.patch<ApiResponse<Leave>>(`/leaves/${id}/status`, { status, rejectionNote }),
};
