import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { leavesApi } from '@/api/leaves.api';
import { useAuthStore } from '@/store/authStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge, { statusBadge } from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import type { Leave } from '@/types';
import { formatDate } from '@/utils/formatDate';
import toast from 'react-hot-toast';

const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual' },
  { value: 'sick', label: 'Sick' },
  { value: 'maternity', label: 'Maternity' },
  { value: 'paternity', label: 'Paternity' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'other', label: 'Other' },
];

interface LeaveForm { type: string; startDate: string; endDate: string; reason: string }

export default function LeavesPage() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [rejectModal, setRejectModal] = useState<{ id: string; open: boolean } | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');

  const canManage = user?.role === 'admin' || user?.role === 'manager';
  const isEmployee = user?.role === 'employee';

  const { data, isLoading } = useQuery({
    queryKey: ['leaves', page, isEmployee],
    queryFn: () => isEmployee ? leavesApi.getMine({ page, limit: 10 }) : leavesApi.getAll({ page, limit: 10 }),
  });

  const createMut = useMutation({
    mutationFn: (d: Record<string, unknown>) => leavesApi.create(d),
    onSuccess: () => { toast.success('Leave request submitted'); qc.invalidateQueries({ queryKey: ['leaves'] }); setCreateOpen(false); reset(); },
    onError: (e: unknown) => toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Error'),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      leavesApi.updateStatus(id, status, note),
    onSuccess: () => { toast.success('Leave request updated'); qc.invalidateQueries({ queryKey: ['leaves'] }); setRejectModal(null); },
    onError: (e: unknown) => toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Error'),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<LeaveForm>();
  const onSubmit = (d: LeaveForm) => createMut.mutate(d);

  const result = data?.data?.data;

  const columns = [
    ...(!isEmployee ? [{
      key: 'employee', header: 'Employee',
      render: (l: Leave) => (
        <div>
          <p className="font-medium text-sm">{l.employeeId?.firstName} {l.employeeId?.lastName}</p>
          <p className="text-xs text-gray-400">{l.employeeId?.department}</p>
        </div>
      ),
    }] : []),
    { key: 'type', header: 'Type', render: (l: Leave) => <Badge variant="indigo">{l.type}</Badge> },
    { key: 'dates', header: 'Period', render: (l: Leave) => <span className="text-sm">{formatDate(l.startDate)} → {formatDate(l.endDate)}</span> },
    { key: 'totalDays', header: 'Days', render: (l: Leave) => <span className="font-medium">{l.totalDays}d</span> },
    { key: 'status', header: 'Status', render: (l: Leave) => <Badge variant={statusBadge(l.status)}>{l.status}</Badge> },
    { key: 'reason', header: 'Reason', render: (l: Leave) => <span className="text-gray-500 dark:text-slate-400 truncate block max-w-xs">{l.reason}</span> },
    ...(canManage ? [{
      key: 'actions', header: '',
      render: (l: Leave) => l.status === 'pending' ? (
        <div className="flex gap-1">
          <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); statusMut.mutate({ id: l._id, status: 'approved' }); }}>
            Approve
          </Button>
          <Button size="sm" variant="danger" onClick={(e) => { e.stopPropagation(); setRejectModal({ id: l._id, open: true }); }}>
            Reject
          </Button>
        </div>
      ) : null,
    }] : []),
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Leave Management</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{result?.pagination.total ?? 0} requests</p>
        </div>
        {isEmployee && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={14} /> Request Leave
          </Button>
        )}
      </div>

      <Card padding={false}>
        <DataTable columns={columns} data={result?.data ?? []} loading={isLoading} keyExtractor={(l) => l._id} />
        {result?.pagination && <Pagination pagination={result.pagination} onPageChange={setPage} />}
      </Card>

      <Modal open={createOpen} onClose={() => { setCreateOpen(false); reset(); }} title="Request Leave" size="sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select label="Leave Type" options={LEAVE_TYPES} placeholder="Select type" error={errors.type?.message} {...register('type', { required: 'Required' })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate', { required: 'Required' })} />
            <Input label="End Date" type="date" error={errors.endDate?.message} {...register('endDate', { required: 'Required' })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Reason</label>
            <textarea rows={3} className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Provide reason (min 10 chars)..." {...register('reason', { required: 'Required', minLength: { value: 10, message: 'Min 10 characters' } })} />
            {errors.reason && <p className="text-xs text-red-500">{errors.reason.message}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => { setCreateOpen(false); reset(); }}>Cancel</Button>
            <Button type="submit" loading={createMut.isPending}>Submit Request</Button>
          </div>
        </form>
      </Modal>

      {rejectModal && (
        <Modal open={rejectModal.open} onClose={() => setRejectModal(null)} title="Reject Leave Request" size="sm">
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Rejection Reason (optional)</label>
              <textarea rows={3} className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={rejectionNote} onChange={(e) => setRejectionNote(e.target.value)} placeholder="Provide a reason..." />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRejectModal(null)}>Cancel</Button>
              <Button variant="danger" loading={statusMut.isPending} onClick={() => statusMut.mutate({ id: rejectModal.id, status: 'rejected', note: rejectionNote })}>
                Reject
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
