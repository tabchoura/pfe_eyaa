import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { leavesApi } from '@/api/leaves.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useLeaves = (params?: Params, mine = false) =>
  useQuery({
    queryKey: ['leaves', params, mine],
    queryFn: () => mine ? leavesApi.getMine(params) : leavesApi.getAll(params),
    select: (res) => res.data.data,
  });

export const useCreateLeave = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Params) => leavesApi.create(data),
    onSuccess: () => { toast.success('Leave request submitted'); qc.invalidateQueries({ queryKey: ['leaves'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};

export const useUpdateLeaveStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, rejectionNote }: { id: string; status: string; rejectionNote?: string }) =>
      leavesApi.updateStatus(id, status, rejectionNote),
    onSuccess: () => { toast.success('Leave request updated'); qc.invalidateQueries({ queryKey: ['leaves'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};
