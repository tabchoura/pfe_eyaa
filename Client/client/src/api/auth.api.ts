import api from './axios';
import type { ApiResponse, AuthUser, EmployeeProfile } from '@/types';

export const authApi = {
  login: (email: string, password: string) =>
    api.post<ApiResponse<{ accessToken: string; user: AuthUser }>>('/auth/login', { email, password }),

  logout: () => api.post('/auth/logout'),

  refresh: () => api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh'),

  getMe: () => api.get<ApiResponse<{ user: AuthUser; profile: EmployeeProfile }>>('/auth/me'),

  updateProfile: (data: Record<string, unknown>) =>
    api.patch<ApiResponse<EmployeeProfile>>('/auth/me/profile', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post<ApiResponse<null>>('/auth/me/change-password', data),
};
