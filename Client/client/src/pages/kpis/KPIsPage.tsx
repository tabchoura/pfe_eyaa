import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Award, ChevronRight } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { kpisApi } from '@/api/kpis.api';
import { employeesApi } from '@/api/employees.api';
import { useAuthStore } from '@/store/authStore';
import Card, { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import type { KPI, KPIMetric } from '@/types';
import { formatDate } from '@/utils/formatDate';
import toast from 'react-hot-toast';

const GRADE_COLOR: Record<string, 'green' | 'blue' | 'yellow' | 'red' | 'gray'> = {
  A: 'green', B: 'blue', C: 'yellow', D: 'yellow', F: 'red',
};

const PERIOD_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'annual', label: 'Annual' },
];

interface KPIForm {
  employeeId: string;
  period: string;
  periodStart: string;
  periodEnd: string;
  managerComment: string;
  metrics: { name: string; target: number; actual: number; weight: number }[];
}

function MetricBar({ metric }: { metric: KPIMetric }) {
  const achievement = Math.min(Math.round((metric.actual / metric.target) * 100), 150);
  const capped = Math.min(achievement, 100);
  const color = achievement >= 100 ? 'bg-emerald-500' : achievement >= 75 ? 'bg-indigo-500' : achievement >= 50 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-800 dark:text-slate-200">{metric.name}</span>
        <span className="text-gray-500 dark:text-slate-400 text-xs">
          {metric.actual}/{metric.target} · <span className="font-semibold">{achievement}%</span> · weight {metric.weight}%
        </span>
      </div>
      <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${capped}%` }} />
      </div>
      <div className="flex justify-between text-xs text-gray-400 dark:text-slate-500">
        <span>0</span>
        <span>Score: <b className="text-gray-700 dark:text-slate-300">{metric.score.toFixed(1)}</b></span>
        <span>{metric.target}</span>
      </div>
    </div>
  );
}

function KPIDetailModal({ kpi, onClose, canFinalize, onFinalize, finalizing }: {
  kpi: KPI;
  onClose: () => void;
  canFinalize?: boolean;
  onFinalize?: () => void;
  finalizing?: boolean;
}) {
  return (
    <Modal open={!!kpi} onClose={onClose} title="KPI Review Detail" size="lg">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-900 dark:text-slate-100">
              {kpi.employeeId?.firstName} {kpi.employeeId?.lastName}
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400 capitalize">
              {kpi.period} · {formatDate(kpi.periodStart)} – {formatDate(kpi.periodEnd)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">{kpi.totalScore.toFixed(1)}</p>
            <Badge variant={GRADE_COLOR[kpi.grade] ?? 'gray'}>Grade {kpi.grade}</Badge>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">Metrics Breakdown</p>
          <div className="space-y-4">
            {kpi.metrics.map((m, i) => <MetricBar key={i} metric={m} />)}
          </div>
        </div>

        {kpi.managerComment && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
            <p className="text-xs text-blue-500 dark:text-blue-400 font-medium mb-1">Manager Comment</p>
            <p className="text-sm text-blue-800 dark:text-blue-300">{kpi.managerComment}</p>
          </div>
        )}

        {canFinalize && !kpi.isFinalized && (
          <div className="flex justify-end">
            <Button onClick={onFinalize} loading={finalizing}>Finalize Review</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ─── EMPLOYEE VIEW ─── */
function EmployeeKPIsView() {
  const [page, setPage] = useState(1);
  const [detailKPI, setDetailKPI] = useState<KPI | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['kpis-mine', page],
    queryFn: () => kpisApi.getMine({ page, limit: 10 }),
  });

  const result = data?.data?.data;

  const columns = [
    {
      key: 'period', header: 'Period',
      render: (k: KPI) => <Badge variant="indigo" className="capitalize">{k.period}</Badge>,
    },
    {
      key: 'dates', header: 'Range',
      render: (k: KPI) => (
        <span className="text-sm text-gray-500 dark:text-slate-400">
          {formatDate(k.periodStart)} – {formatDate(k.periodEnd)}
        </span>
      ),
    },
    {
      key: 'totalScore', header: 'Score',
      render: (k: KPI) => <span className="font-bold text-indigo-600 dark:text-indigo-400">{k.totalScore.toFixed(1)}</span>,
    },
    {
      key: 'grade', header: 'Grade',
      render: (k: KPI) => <Badge variant={GRADE_COLOR[k.grade] ?? 'gray'}><Award size={10} className="mr-1" />{k.grade}</Badge>,
    },
    {
      key: 'metrics', header: 'Metrics',
      render: (k: KPI) => <span className="text-sm text-gray-500 dark:text-slate-400">{k.metrics.length} metric{k.metrics.length !== 1 ? 's' : ''}</span>,
    },
    {
      key: 'status', header: 'Status',
      render: (k: KPI) => <Badge variant={k.isFinalized ? 'green' : 'yellow'}>{k.isFinalized ? 'Finalized' : 'Draft'}</Badge>,
    },
    {
      key: 'action', header: '',
      render: () => <ChevronRight size={14} className="text-gray-400 dark:text-slate-500" />,
    },
  ];

  if (isLoading) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">My KPI Reviews</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
          {result?.pagination.total ?? 0} review{(result?.pagination.total ?? 0) !== 1 ? 's' : ''} submitted by your manager
        </p>
      </div>

      {(result?.data.length ?? 0) === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Award size={36} className="mx-auto text-gray-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-gray-500 dark:text-slate-400">No KPI reviews yet.</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Your manager will submit your first review.</p>
          </div>
        </Card>
      ) : (
        <Card padding={false}>
          <DataTable
            columns={columns}
            data={result?.data ?? []}
            loading={isLoading}
            keyExtractor={(k) => k._id}
            onRowClick={(k) => setDetailKPI(k)}
          />
          {result?.pagination && <Pagination pagination={result.pagination} onPageChange={setPage} />}
        </Card>
      )}

      {detailKPI && (
        <KPIDetailModal
          kpi={detailKPI}
          onClose={() => setDetailKPI(null)}
          canFinalize={false}
        />
      )}
    </div>
  );
}

/* ─── MANAGER / ADMIN VIEW ─── */
export default function KPIsPage() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailKPI, setDetailKPI] = useState<KPI | null>(null);

  const canManage = user?.role === 'admin' || user?.role === 'manager';

  if (!canManage) return <EmployeeKPIsView />;

  const { data, isLoading } = useQuery({
    queryKey: ['kpis', page],
    queryFn: () => kpisApi.getAll({ page, limit: 10 }),
  });

  const { data: empData } = useQuery({
    queryKey: ['employees-list'],
    queryFn: () => employeesApi.getAll({ limit: 100 }),
  });

  const employeeOptions = (empData?.data?.data?.data ?? []).map((e) => ({
    value: e._id,
    label: `${e.firstName} ${e.lastName} (${e.employeeCode})`,
  }));

  const createMut = useMutation({
    mutationFn: (d: Record<string, unknown>) => kpisApi.create(d),
    onSuccess: () => {
      toast.success('KPI review created');
      qc.invalidateQueries({ queryKey: ['kpis'] });
      setCreateOpen(false);
      reset();
    },
    onError: (e: unknown) =>
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Error'),
  });

  const finalizeMut = useMutation({
    mutationFn: (id: string) => kpisApi.update(id, { isFinalized: true }),
    onSuccess: () => {
      toast.success('KPI finalized');
      qc.invalidateQueries({ queryKey: ['kpis'] });
      setDetailKPI(null);
    },
  });

  const { register, handleSubmit, control, reset, watch, formState: { errors } } = useForm<KPIForm>({
    defaultValues: { metrics: [{ name: '', target: 100, actual: 0, weight: 100 }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'metrics' });
  const metrics = watch('metrics');
  const totalWeight = metrics.reduce((s, m) => s + (Number(m.weight) || 0), 0);

  const onSubmit = (d: KPIForm) => {
    if (Math.abs(totalWeight - 100) > 0.01) {
      toast.error('Metric weights must sum to 100');
      return;
    }
    createMut.mutate({
      ...d,
      metrics: d.metrics.map((m) => ({
        ...m,
        target: Number(m.target),
        actual: Number(m.actual),
        weight: Number(m.weight),
      })),
    });
  };

  const result = data?.data?.data;

  const columns = [
    {
      key: 'employee', header: 'Employee',
      render: (k: KPI) => (
        <div>
          <p className="font-medium text-sm text-gray-900 dark:text-slate-100">
            {k.employeeId?.firstName} {k.employeeId?.lastName}
          </p>
          <p className="text-xs text-gray-400 dark:text-slate-500">{k.employeeId?.department}</p>
        </div>
      ),
    },
    {
      key: 'period', header: 'Period',
      render: (k: KPI) => <Badge variant="indigo">{k.period}</Badge>,
    },
    {
      key: 'dates', header: 'Range',
      render: (k: KPI) => (
        <span className="text-sm text-gray-500 dark:text-slate-400">
          {formatDate(k.periodStart)} – {formatDate(k.periodEnd)}
        </span>
      ),
    },
    {
      key: 'totalScore', header: 'Score',
      render: (k: KPI) => <span className="font-bold text-gray-900 dark:text-slate-100">{k.totalScore.toFixed(1)}</span>,
    },
    {
      key: 'grade', header: 'Grade',
      render: (k: KPI) => (
        <Badge variant={GRADE_COLOR[k.grade] ?? 'gray'}><Award size={10} className="mr-1" />{k.grade}</Badge>
      ),
    },
    {
      key: 'isFinalized', header: 'Status',
      render: (k: KPI) => (
        <Badge variant={k.isFinalized ? 'green' : 'yellow'}>{k.isFinalized ? 'Finalized' : 'Draft'}</Badge>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">KPI Reviews</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
            {result?.pagination.total ?? 0} reviews
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={14} /> New Review
        </Button>
      </div>

      <Card padding={false}>
        <DataTable
          columns={columns}
          data={result?.data ?? []}
          loading={isLoading}
          keyExtractor={(k) => k._id}
          onRowClick={(k) => setDetailKPI(k)}
        />
        {result?.pagination && <Pagination pagination={result.pagination} onPageChange={setPage} />}
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); reset(); }} title="New KPI Review" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Employee"
            options={employeeOptions}
            placeholder="Select employee"
            {...register('employeeId', { required: 'Required' })}
          />
          {errors.employeeId && <p className="text-xs text-red-500">{errors.employeeId.message}</p>}

          <div className="grid grid-cols-3 gap-3">
            <Select label="Period" options={PERIOD_OPTIONS} {...register('period')} />
            <Input label="Period Start" type="date" {...register('periodStart', { required: 'Required' })} />
            <Input label="Period End" type="date" {...register('periodEnd', { required: 'Required' })} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">KPI Metrics</label>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium ${Math.abs(totalWeight - 100) < 0.01 ? 'text-emerald-600' : 'text-red-500'}`}>
                  Weight: {totalWeight}/100
                </span>
                <Button type="button" size="sm" variant="ghost" onClick={() => append({ name: '', target: 100, actual: 0, weight: 0 })}>
                  <Plus size={12} /> Add
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              {fields.map((field, i) => (
                <div key={field.id} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-4">
                    <input
                      placeholder="Metric name"
                      className="w-full px-2.5 py-1.5 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      {...register(`metrics.${i}.name`, { required: true })}
                    />
                  </div>
                  <div className="col-span-2">
                    <input type="number" placeholder="Target"
                      className="w-full px-2.5 py-1.5 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      {...register(`metrics.${i}.target`)} />
                  </div>
                  <div className="col-span-2">
                    <input type="number" placeholder="Actual"
                      className="w-full px-2.5 py-1.5 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      {...register(`metrics.${i}.actual`)} />
                  </div>
                  <div className="col-span-2">
                    <input type="number" placeholder="Weight%"
                      className="w-full px-2.5 py-1.5 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      {...register(`metrics.${i}.weight`)} />
                  </div>
                  <div className="col-span-2">
                    <Button
                      type="button" size="sm" variant="ghost"
                      onClick={() => remove(i)}
                      disabled={fields.length === 1}
                      className="text-red-400 hover:text-red-600 w-full"
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
              <p className="text-xs text-gray-400 dark:text-slate-500">Name · Target · Actual · Weight%</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Manager Comment</label>
            <textarea
              rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              {...register('managerComment')}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => { setCreateOpen(false); reset(); }}>Cancel</Button>
            <Button type="submit" loading={createMut.isPending}>Create Review</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      {detailKPI && (
        <KPIDetailModal
          kpi={detailKPI}
          onClose={() => setDetailKPI(null)}
          canFinalize={true}
          onFinalize={() => finalizeMut.mutate(detailKPI._id)}
          finalizing={finalizeMut.isPending}
        />
      )}
    </div>
  );
}
