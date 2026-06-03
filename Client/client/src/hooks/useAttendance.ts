import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi } from '@/api/attendance.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useAttendance = (params?: Params, isEmployee = false) =>
  useQuery({
    queryKey: ['attendance', params, isEmployee],
    queryFn: () => isEmployee ? attendanceApi.getMine(params) : attendanceApi.getAll(params),
    select: (res) => res.data.data,
  });

export const useMyTodayAttendance = () =>
  useQuery({
    queryKey: ['attendance-today'],
    queryFn: () => attendanceApi.getMine({ page: 1, limit: 1 }),
    select: (res) => {
      const records = res.data.data?.data ?? [];
      const today = new Date().toDateString();
      const record = records[0];
      if (record && new Date(record.date).toDateString() === today) return record;
      return null;
    },
    refetchInterval: 60_000,
  });

export const useClockIn = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notes?: string) => attendanceApi.clockIn(notes),
    onSuccess: () => {
      toast.success('Clocked in!');
      qc.invalidateQueries({ queryKey: ['attendance'] });
      qc.invalidateQueries({ queryKey: ['attendance-today'] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useClockOut = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notes?: string) => attendanceApi.clockOut(notes),
    onSuccess: () => {
      toast.success('Clocked out successfully!');
      qc.invalidateQueries({ queryKey: ['attendance'] });
      qc.invalidateQueries({ queryKey: ['attendance-today'] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
};
