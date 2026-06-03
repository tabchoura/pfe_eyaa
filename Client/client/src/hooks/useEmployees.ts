import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeesApi } from '@/api/employees.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;

const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useEmployees = (params?: Params) =>
  useQuery({
    queryKey: ['employees', params],
    queryFn: () => employeesApi.getAll(params),
    select: (res) => res.data.data,
  });

export const useEmployee = (id?: string) =>
  useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeesApi.getById(id!),
    enabled: !!id,
    select: (res) => res.data.data,
  });

export const useCreateEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Params) => employeesApi.create(data),
    onSuccess: () => { toast.success('Employee created'); qc.invalidateQueries({ queryKey: ['employees'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useUpdateEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Params }) => employeesApi.update(id, data),
    onSuccess: (_, { id }) => {
      toast.success('Employee updated');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['employee', id] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
};
