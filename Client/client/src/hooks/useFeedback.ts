import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feedbackApi } from '@/api/feedback.api';
import toast from 'react-hot-toast';

type Params = Record<string, unknown>;
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Something went wrong';

export const useFeedbackForEmployee = (employeeId?: string, params?: Params) =>
  useQuery({
    queryKey: ['feedback', 'employee', employeeId, params],
    queryFn: () => feedbackApi.getForEmployee(employeeId!, params),
    enabled: !!employeeId,
    select: (res) => res.data.data,
  });

export const useMyFeedback = (params?: Params) =>
  useQuery({
    queryKey: ['feedback', 'me', params],
    queryFn: () => feedbackApi.getMine(params),
    select: (res) => res.data.data,
  });

export const useCreateFeedback = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Params) => feedbackApi.create(data),
    onSuccess: () => { toast.success('Feedback submitted'); qc.invalidateQueries({ queryKey: ['feedback'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
};
