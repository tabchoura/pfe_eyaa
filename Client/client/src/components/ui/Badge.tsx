import { cn } from '@/utils/cn';

type BadgeVariant = 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'gray' | 'indigo';

interface BadgeProps { children: React.ReactNode; variant?: BadgeVariant; className?: string }

const variants: Record<BadgeVariant, string> = {
  green: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-700',
  red: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 ring-1 ring-red-200 dark:ring-red-700',
  yellow: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-700',
  blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 ring-1 ring-blue-200 dark:ring-blue-700',
  purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 ring-1 ring-purple-200 dark:ring-purple-700',
  gray: 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 ring-1 ring-gray-200 dark:ring-slate-600',
  indigo: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 ring-1 ring-indigo-200 dark:ring-indigo-700',
};

export default function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}

export const statusBadge = (status: string) => {
  const map: Record<string, BadgeVariant> = {
    active: 'green', approved: 'green', done: 'green', present: 'green', positive: 'green',
    pending: 'yellow', in_progress: 'blue', in_review: 'purple', late: 'yellow',
    rejected: 'red', terminated: 'red', absent: 'red', needs_improvement: 'red', sanction: 'red',
    on_leave: 'yellow', half_day: 'yellow', remote: 'blue',
    probation: 'purple', cancelled: 'gray', todo: 'gray', neutral: 'gray', bonus: 'green',
  };
  return map[status] ?? 'gray';
};

export const priorityBadge = (p: string): BadgeVariant => {
  const map: Record<string, BadgeVariant> = { low: 'gray', medium: 'blue', high: 'yellow', critical: 'red' };
  return map[p] ?? 'gray';
};

export type { BadgeVariant };
