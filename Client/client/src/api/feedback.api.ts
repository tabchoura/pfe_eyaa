import api from './axios';
import type { ApiResponse, Feedback, PaginatedResponse } from '@/types';

export const feedbackApi = {
  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<Feedback>>('/feedback', data),

  getForEmployee: (id: string, params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Feedback>>>(`/feedback/employee/${id}`, { params }),

  getMine: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<Feedback>>>('/feedback/me', { params }),
};
