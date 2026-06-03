import api from './axios';
import type { ApiResponse, BonusSanction, PaginatedResponse } from '@/types';

export const bonusesApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<BonusSanction>>>('/bonuses', { params }),

  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<BonusSanction>>('/bonuses', data),

  getForEmployee: (id: string, params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<BonusSanction>>>(`/bonuses/employee/${id}`, { params }),

  acknowledge: (id: string) =>
    api.patch<ApiResponse<BonusSanction>>(`/bonuses/${id}/acknowledge`),
};
