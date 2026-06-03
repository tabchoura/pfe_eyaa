import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Gift, AlertTriangle, Plus, X, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useMe } from '@/hooks/useAuth';
import { useBonuses, useBonusesForEmployee, useCreateBonus, useAcknowledgeBonus } from '@/hooks/useBonuses';
import { useEmployees } from '@/hooks/useEmployees';
import Card, { CardHeader } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import type { BonusSanction, EmployeeProfile } from '@/types';

const REASON_LABELS: Record<string, string> = {
  performance: 'Performance',
  attendance: 'Attendance',
  behaviour: 'Behaviour',
  project_completion: 'Project Completion',
  policy_violation: 'Policy Violation',
  other: 'Other',
};
const createSchema = z
  .object({
    employeeId: z.string().min(1, 'Employee required'),

    type: z.enum(['bonus', 'sanction']),

    reason: z.enum([
      'performance',
      'attendance',
      'behaviour',
      'project_completion',
      'policy_violation',
      'other',
    ]),

    amount: z.number().optional(),

    deductionAmount: z.number().optional(),

    description: z
      .string()
      .min(10, 'At least 10 characters'),

    effectiveDate: z
      .string()
      .min(1, 'Date required'),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'bonus') {
      if (
        data.amount === undefined ||
        isNaN(data.amount) ||
        data.amount <= 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['amount'],
          message: 'Bonus amount is required',
        });
      }
    }

    if (data.type === 'sanction') {
      if (
        data.deductionAmount === undefined ||
        isNaN(data.deductionAmount) ||
        data.deductionAmount <= 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['deductionAmount'],
          message: 'Deduction amount is required',
        });
      }
    }
  });

type FormValues = z.infer<typeof createSchema>;

function CreateModal({ onClose }: { onClose: () => void }) {
  const { data: empData } = useEmployees({ limit: 100 });
  const employees = (empData as { data: EmployeeProfile[] } | undefined)?.data ?? [];
  const createBonus = useCreateBonus();



  const {
  register,
  handleSubmit,
  watch,
  setFocus,
  formState: { errors },
} = useForm<FormValues>({
  resolver: zodResolver(createSchema),
  defaultValues: {
    type: 'bonus',
    reason: 'performance',
    effectiveDate: new Date().toISOString().split('T')[0],
  },
});

  const type = watch('type');

 const onSubmit = (values: FormValues) => {
  const payload: Record<string, unknown> = { ...values };
  if (values.type === 'bonus') delete payload.deductionAmount;
  else delete payload.amount;
  createBonus.mutate(payload, { onSuccess: onClose });
};

useEffect(() => {
  if (errors.amount) setFocus('amount');
  else if (errors.deductionAmount) setFocus('deductionAmount');
}, [errors, setFocus]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 dark:border-slate-700">
          <h3 className="font-semibold text-gray-900 dark:text-slate-100">Issue Bonus / Sanction</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="label">Employee</label>
            <select {...register('employeeId')} className="input">
              <option value="">Select employee…</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>{e.firstName} {e.lastName} ({e.employeeCode})</option>
              ))}
            </select>
            {errors.employeeId && <p className="form-error">{errors.employeeId.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select {...register('type')} className="input">
                <option value="bonus">Bonus</option>
                <option value="sanction">Sanction</option>
              </select>
            </div>
            <div>
              <label className="label">Reason</label>
              <select {...register('reason')} className="input">
                {Object.entries(REASON_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {type === 'bonus' ? (
              <div>
                <label className="label">Bonus Amount ($)</label>
                <input type="number" min="0" step="0.01" {...register('amount', { valueAsNumber: true })} className="input" placeholder="0.00" />
                {errors.amount && <p className="form-error">{errors.amount.message}</p>}
              </div>
            ) : (
              <div>
                <label className="label">Deduction Amount ($)</label>
                <input type="number" min="0" step="0.01" {...register('deductionAmount', { valueAsNumber: true })} className="input" placeholder="0.00" />
                {errors.deductionAmount && <p className="form-error">{errors.deductionAmount.message}</p>}
              </div>
            )}
            <div>
              <label className="label">Effective Date</label>
              <input type="date" {...register('effectiveDate')} className="input" />
              {errors.effectiveDate && <p className="form-error">{errors.effectiveDate.message}</p>}
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input resize-none" placeholder="Describe the reason (min 10 characters)…" />
            {errors.description && <p className="form-error">{errors.description.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={createBonus.isPending} className="btn-primary flex-1">
              {createBonus.isPending ? 'Saving…' : 'Issue Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RecordRow({ record, canAcknowledge }: { record: BonusSanction; canAcknowledge: boolean }) {
  const acknowledge = useAcknowledgeBonus();
  const isBonus = record.type === 'bonus';

  return (
    <div className={`flex items-start gap-4 p-4 rounded-xl border ${isBonus ? 'border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-red-100 dark:border-red-900/40 bg-red-50/50 dark:bg-red-900/10'}`}>
      <div className={`mt-0.5 p-2 rounded-lg flex-shrink-0 ${isBonus ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-500 dark:text-red-400'}`}>
        {isBonus ? <Gift size={16} /> : <AlertTriangle size={16} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={isBonus ? 'green' : 'red'}>{record.type}</Badge>
          <span className="text-xs text-gray-500 dark:text-slate-400 capitalize">{REASON_LABELS[record.reason] ?? record.reason}</span>
          {record.isAcknowledged && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500"><Check size={11} />Acknowledged</span>
          )}
        </div>
        {(record.employeeId as unknown as { firstName?: string })?.firstName && (
          <p className="text-sm font-medium text-gray-900 dark:text-slate-100 mt-0.5">
            {(record.employeeId as unknown as { firstName: string; lastName: string }).firstName}{' '}
            {(record.employeeId as unknown as { firstName: string; lastName: string }).lastName}
          </p>
        )}
        <p className="text-sm text-gray-600 dark:text-slate-300 mt-0.5 line-clamp-2">{record.description}</p>
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{new Date(record.effectiveDate).toLocaleDateString()}</p>
      </div>

      <div className="text-right flex-shrink-0 flex flex-col items-end gap-2">
        {isBonus && record.amount != null && (
          <p className="text-base font-bold text-emerald-700">+${record.amount.toLocaleString()}</p>
        )}
        {!isBonus && record.deductionAmount != null && (
          <p className="text-base font-bold text-red-700">-${record.deductionAmount.toLocaleString()}</p>
        )}
        {canAcknowledge && !record.isAcknowledged && (
          <button
            onClick={() => acknowledge.mutate(record._id)}
            disabled={acknowledge.isPending}
            className="text-xs px-3 py-1.5 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-300 transition-colors"
          >
            {acknowledge.isPending ? '…' : 'Acknowledge'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function BonusSanctionsPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';
  const canCreate = isAdmin || isManager;

  const [showCreate, setShowCreate] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'all' | 'bonus' | 'sanction'>('all');

  const { data: meData } = useMe();
  const employeeProfileId = meData?.profile?._id;

  const { data: allData, isLoading: allLoading } = useBonuses(
    canCreate ? (typeFilter !== 'all' ? { type: typeFilter } : {}) : undefined
  );

  const { data: myData, isLoading: myLoading } = useBonusesForEmployee(
    isEmployee ? employeeProfileId : undefined,
    typeFilter !== 'all' ? { type: typeFilter } : {}
  );

  const records: BonusSanction[] = canCreate
    ? ((allData as { data: BonusSanction[] } | undefined)?.data ?? [])
    : ((myData as { data: BonusSanction[] } | undefined)?.data ?? []);

  const isLoading = canCreate ? allLoading : (isEmployee && myLoading);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Bonuses & Sanctions</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
            {isEmployee ? 'Your bonus and sanction history' : 'Issue and manage employee records'}
          </p>
        </div>
        {canCreate && (
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Issue New
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'bonus', 'sanction'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              typeFilter === t
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
            }`}
          >
            {t === 'all' ? 'All' : t === 'bonus' ? 'Bonuses' : 'Sanctions'}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader title={isEmployee ? 'My Records' : 'All Records'} subtitle={`${records.length} records`} />
        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Gift size={32} className="mb-3 opacity-40" />
            <p className="text-sm">No records found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <RecordRow key={record._id} record={record} canAcknowledge={isEmployee} />
            ))}
          </div>
        )}
      </Card>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
