import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useTasks = (params?: Params) =>
  useQuery({
    queryKey: ['tasks', params],
    queryFn: () => tasksApi.getAll(params),
    select: (res) => res.data.data,
  });

export const useTask = (id?: string) =>
  useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksApi.getById(id!),
    enabled: !!id,
    select: (res) => res.data.data,
  });

export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Params) => tasksApi.create(data),
    onSuccess: () => { toast.success('Task created'); qc.invalidateQueries({ queryKey: ['tasks'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Params }) => tasksApi.update(id, data),
    onSuccess: (_, { id }) => {
      toast.success('Task updated');
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['task', id] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useUpdateTaskStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, actualHours }: { id: string; status: string; actualHours?: number }) =>
      tasksApi.updateStatus(id, status, actualHours),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries({ queryKey: ['tasks'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => { toast.success('Task deleted'); qc.invalidateQueries({ queryKey: ['tasks'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};
