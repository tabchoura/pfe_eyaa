import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { tasksApi } from '@/api/tasks.api';
import { employeesApi } from '@/api/employees.api';
import { useAuthStore } from '@/store/authStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge, { statusBadge, priorityBadge } from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import type { Task } from '@/types';
import { formatDate } from '@/utils/formatDate';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
  { value: 'cancelled', label: 'Cancelled' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

interface TaskForm {
  title: string;
  description: string;
  assignedTo: string;
  priority: string;
  dueDate: string;
  estimatedHours: number;
}

export default function TasksPage() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [statusModal, setStatusModal] = useState<{ task: Task; open: boolean } | null>(null);

  const canManage = user?.role === 'admin' || user?.role === 'manager';

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', page, search, filterStatus, filterPriority],
    queryFn: () => tasksApi.getAll({
      page, limit: 10,
      search: search || undefined,
      status: filterStatus || undefined,
      priority: filterPriority || undefined,
    }),
  });

  const { data: empData } = useQuery({
    queryKey: ['employees-list'],
    queryFn: () => employeesApi.getAll({ limit: 100 }),
    enabled: canManage,
  });

  const employeeOptions = (empData?.data?.data?.data ?? []).map((e) => ({
    value: e._id,
    label: `${e.firstName} ${e.lastName} (${e.department})`,
  }));

  const createMut = useMutation({
    mutationFn: (data: Record<string, unknown>) => tasksApi.create(data),
    onSuccess: () => { toast.success('Task created'); qc.invalidateQueries({ queryKey: ['tasks'] }); setCreateOpen(false); reset(); },
    onError: (e: unknown) => toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Error'),
  });

  const updateStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => tasksApi.updateStatus(id, status),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries({ queryKey: ['tasks'] }); setStatusModal(null); },
    onError: (e: unknown) => toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Error'),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskForm>();

  const onSubmit = (d: TaskForm) =>
    createMut.mutate({ ...d, estimatedHours: Number(d.estimatedHours) || undefined });

  const result = data?.data?.data;

  const columns = [
    {
      key: 'title', header: 'Task',
      render: (t: Task) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-slate-100">{t.title}</p>
          {t.description && <p className="text-xs text-gray-400 truncate max-w-xs">{t.description}</p>}
        </div>
      ),
    },
    {
      key: 'assignedTo', header: 'Assigned To',
      render: (t: Task) => (
        <span className="text-sm">{t.assignedTo?.firstName} {t.assignedTo?.lastName}</span>
      ),
    },
    {
      key: 'priority', header: 'Priority',
      render: (t: Task) => <Badge variant={priorityBadge(t.priority)}>{t.priority}</Badge>,
    },
    {
      key: 'status', header: 'Status',
      render: (t: Task) => <Badge variant={statusBadge(t.status)}>{t.status.replace('_', ' ')}</Badge>,
    },
    {
      key: 'dueDate', header: 'Due',
      render: (t: Task) => {
        const overdue = new Date(t.dueDate) < new Date() && t.status !== 'done';
        return (
          <span className={overdue ? 'text-red-500 font-medium flex items-center gap-1' : 'text-gray-500 dark:text-slate-400'}>
            {overdue && <AlertCircle size={12} />}{formatDate(t.dueDate)}
          </span>
        );
      },
    },
    {
      key: 'actions', header: '',
      render: (t: Task) => (
        <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setStatusModal({ task: t, open: true }); }}>
          Update Status
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Tasks</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{result?.pagination.total ?? 0} total tasks</p>
        </div>
        {canManage && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={14} /> New Task
          </Button>
        )}
      </div>

      <Card padding={false}>
        <div className="flex flex-wrap gap-3 p-4 border-b border-gray-100 dark:border-slate-700">
          <div className="relative flex-1 min-w-44">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search tasks..."
              className="w-full pl-8 pr-4 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select value={filterPriority} onChange={(e) => { setFilterPriority(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">All Priorities</option>
            {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <DataTable columns={columns} data={result?.data ?? []} loading={isLoading} keyExtractor={(t) => t._id} />
        {result?.pagination && <Pagination pagination={result.pagination} onPageChange={setPage} />}
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); reset(); }} title="Create New Task">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Title" placeholder="Task title" error={errors.title?.message} {...register('title', { required: 'Required' })} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Description</label>
            <textarea rows={2} className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" {...register('description')} />
          </div>
          <Select label="Assign To" options={employeeOptions} placeholder="Select employee" error={errors.assignedTo?.message} {...register('assignedTo', { required: 'Required' })} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Priority" options={PRIORITY_OPTIONS} {...register('priority')} />
            <Input label="Due Date" type="date" error={errors.dueDate?.message} {...register('dueDate', { required: 'Required' })} />
          </div>
          <Input label="Estimated Hours" type="number" min={0} {...register('estimatedHours')} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => { setCreateOpen(false); reset(); }}>Cancel</Button>
            <Button type="submit" loading={createMut.isPending}>Create Task</Button>
          </div>
        </form>
      </Modal>

      {/* Status Update Modal */}
      {statusModal && (
        <Modal open={statusModal.open} onClose={() => setStatusModal(null)} title="Update Task Status" size="sm">
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">"{statusModal.task.title}"</p>
          <div className="grid grid-cols-2 gap-2">
            {STATUS_OPTIONS.filter((o) => o.value !== 'cancelled').map((o) => (
              <Button
                key={o.value}
                variant={statusModal.task.status === o.value ? 'primary' : 'secondary'}
                size="sm"
                loading={updateStatusMut.isPending}
                onClick={() => updateStatusMut.mutate({ id: statusModal.task._id, status: o.value })}
              >
                {o.label}
              </Button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
