import api from './axios';
import type { ApiResponse, EmployeeProfile, PaginatedResponse } from '@/types';

export interface CvAnalysisResult {
  isCv: boolean;
  reason: string;
  skills: { name: string; level: number }[];
  summary: string;
}

export const employeesApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<PaginatedResponse<EmployeeProfile>>>('/employees', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<EmployeeProfile>>(`/employees/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<EmployeeProfile>>('/employees', data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put<ApiResponse<EmployeeProfile>>(`/employees/${id}`, data),

  analyzeCv: (file: File) => {
    const formData = new FormData();
    formData.append('cv', file);
    return api.post<ApiResponse<CvAnalysisResult>>('/employees/analyze-cv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
