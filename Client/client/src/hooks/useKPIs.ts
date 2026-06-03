import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kpisApi } from '@/api/kpis.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useKPIs = (params?: Params) =>
  useQuery({
    queryKey: ['kpis', params],
    queryFn: () => kpisApi.getAll(params),
    select: (res) => res.data.data,
  });

export const useKPI = (id?: string) =>
  useQuery({
    queryKey: ['kpi', id],
    queryFn: () => kpisApi.getById(id!),
    enabled: !!id,
    select: (res) => res.data.data,
  });

export const useKPITrend = (employeeId?: string) =>
  useQuery({
    queryKey: ['kpi-trend', employeeId],
    queryFn: () => kpisApi.getTrend(employeeId!),
    enabled: !!employeeId,
    select: (res) => res.data.data,
  });

export const useCreateKPI = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Params) => kpisApi.create(data),
    onSuccess: () => { toast.success('KPI review created'); qc.invalidateQueries({ queryKey: ['kpis'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useUpdateKPI = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Params }) => kpisApi.update(id, data),
    onSuccess: (_, { id }) => {
      toast.success('KPI updated');
      qc.invalidateQueries({ queryKey: ['kpis'] });
      qc.invalidateQueries({ queryKey: ['kpi', id] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
};
