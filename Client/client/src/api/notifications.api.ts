import api from './axios';
import type { ApiResponse } from '@/types';

export interface NotificationItem {
  type: 'leave' | 'task' | 'bonus';
  message: string;
  count: number;
  link: string;
}

export interface NotificationsData {
  items: NotificationItem[];
  total: number;
}

export const notificationsApi = {
  get: () => api.get<ApiResponse<NotificationsData>>('/notifications'),
};
