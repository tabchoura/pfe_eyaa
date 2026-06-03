import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bonusesApi } from '@/api/bonuses.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useBonuses = (params?: Params) =>
  useQuery({
    queryKey: ['bonuses', params],
    queryFn: () => bonusesApi.getAll(params),
    select: (res) => res.data.data,
  });

export const useBonusesForEmployee = (employeeId?: string, params?: Params) =>
  useQuery({
    queryKey: ['bonuses', 'employee', employeeId, params],
    queryFn: () => bonusesApi.getForEmployee(employeeId!, params),
    enabled: !!employeeId,
    select: (res) => res.data.data,
  });

export const useCreateBonus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Params) => bonusesApi.create(data),
    onSuccess: () => { toast.success('Record created'); qc.invalidateQueries({ queryKey: ['bonuses'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useAcknowledgeBonus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bonusesApi.acknowledge(id),
    onSuccess: () => { toast.success('Acknowledged'); qc.invalidateQueries({ queryKey: ['bonuses'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};
