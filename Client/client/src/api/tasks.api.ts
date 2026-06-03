import api from './axios';
import type { ApiResponse, Task, PaginatedResponse } from '@/types';

export const tasksApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Task>>>('/tasks', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<Task>>(`/tasks/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<Task>>('/tasks', data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put<ApiResponse<Task>>(`/tasks/${id}`, data),

  updateStatus: (id: string, status: string, actualHours?: number) =>
    api.patch<ApiResponse<Task>>(`/tasks/${id}/status`, { status, actualHours }),

  delete: (id: string) =>
    api.delete(`/tasks/${id}`),
};
