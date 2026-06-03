import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/api/analytics.api';

export const useDashboardAnalytics = () =>
  useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: analyticsApi.getDashboard,
    staleTime: 2 * 60 * 1000,
    select: (res) => res.data.data,
  });

export const useTeamAnalytics = (managerId?: string) =>
  useQuery({
    queryKey: ['analytics', 'team', managerId],
    queryFn: () => analyticsApi.getTeam(managerId!),
    enabled: !!managerId,
    staleTime: 2 * 60 * 1000,
    select: (res) => res.data.data,
  });

export const useEmployeeAnalytics = (employeeProfileId?: string) =>
  useQuery({
    queryKey: ['analytics', 'employee', employeeProfileId],
    queryFn: () => analyticsApi.getEmployee(employeeProfileId!),
    enabled: !!employeeProfileId,
    staleTime: 2 * 60 * 1000,
    select: (res) => res.data.data,
  });
