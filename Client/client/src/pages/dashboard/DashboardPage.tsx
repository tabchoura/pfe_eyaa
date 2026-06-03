import { useQuery } from '@tanstack/react-query';
import { Users, CalendarCheck, CheckSquare, TrendingUp, Clock, Umbrella, Award } from 'lucide-react';
import { analyticsApi } from '@/api/analytics.api';
import { useAuthStore } from '@/store/authStore';
import StatCard from '@/components/ui/StatCard';
import Card, { CardHeader } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from 'recharts';
import type { DashboardData } from '@/types';
import { getTooltipStyle, getGridColor, getAxisTickStyle } from '@/utils/chartTheme';

function ChartTooltip({ active, payload, label, formatter }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[];
  label?: string; formatter?: (v: number, n: string) => string;
}) {
  if (!active || !payload?.length) return null;
  const isDark = document.documentElement.classList.contains('dark');
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-xl px-3 py-2.5 text-xs">
      {label && <p className="font-semibold text-gray-700 dark:text-slate-300 mb-1.5">{label}</p>}
      {payload.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
          <span className="text-gray-500 dark:text-slate-400">{item.name}:</span>
          <span className="font-medium text-gray-800 dark:text-slate-200">
            {formatter ? formatter(item.value, item.name) : item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

const ATTENDANCE_COLORS: Record<string, string> = {
  present: '#10b981', late: '#f59e0b', absent: '#ef4444', remote: '#6366f1', half_day: '#8b5cf6',
};
const TASK_COLORS: Record<string, string> = {
  todo: '#94a3b8', in_progress: '#3b82f6', in_review: '#8b5cf6', done: '#10b981', cancelled: '#e5e7eb',
};
const GRADE_COLORS: Record<string, string> = {
  A: '#10b981', B: '#6366f1', C: '#f59e0b', D: '#f97316', F: '#ef4444',
};
const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';

  const { data: dashRes, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => analyticsApi.getDashboard(),
    enabled: isAdmin,
  });

  const dash = dashRes?.data?.data as DashboardData | undefined;

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Welcome back</h2>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Here's your workspace overview</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="My Tasks" value="—" icon={CheckSquare} subtitle="View in Tasks tab" />
          <StatCard title="Attendance" value="—" icon={CalendarCheck} iconColor="text-emerald-600" iconBg="bg-emerald-50" subtitle="View in Attendance tab" />
          <StatCard title="Leave Balance" value="—" icon={Umbrella} iconColor="text-amber-600" iconBg="bg-amber-50" subtitle="View in Leaves tab" />
        </div>
        <Card>
          <p className="text-sm text-gray-500 dark:text-slate-400 text-center py-6">Full analytics available for managers and admins.</p>
        </Card>
      </div>
    );
  }

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const totalPresent = dash?.attendance.find((a) => a._id === 'present')?.count ?? 0;
  const totalRemote = dash?.attendance.find((a) => a._id === 'remote')?.count ?? 0;
  const totalLate = dash?.attendance.find((a) => a._id === 'late')?.count ?? 0;
  const totalAbsent = dash?.attendance.find((a) => a._id === 'absent')?.count ?? 0;
  const todayCheckedIn = totalPresent + totalLate + totalRemote;
  const activeEmployees = dash?.overview.activeEmployees ?? 1;
  const attendanceRate = Math.round((todayCheckedIn / activeEmployees) * 100);

  const totalTasks = dash?.tasks.reduce((s, t) => s + t.count, 0) ?? 0;
  const doneTasks = dash?.tasks.find((t) => t._id === 'done')?.count ?? 0;
  const taskCompletionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const pendingTasks = dash?.tasks.find((t) => t._id === 'todo')?.count ?? 0;
  const inProgressTasks = dash?.tasks.find((t) => t._id === 'in_progress')?.count ?? 0;

  const attendancePieData = (dash?.attendance ?? []).map((a) => ({
    name: a._id.replace('_', ' '),
    value: a.count,
    fill: ATTENDANCE_COLORS[a._id] ?? '#94a3b8',
  }));

  const taskPieData = (dash?.tasks ?? []).map((t) => ({
    name: t._id.replace('_', ' '),
    value: t.count,
    fill: TASK_COLORS[t._id] ?? '#94a3b8',
  }));

  const deptData = (dash?.byDepartment ?? []).map((d) => ({ name: d._id, count: d.count }));

  const gradeDist = (dash?.kpiGradeDistribution ?? []).map((g) => ({
    grade: g._id,
    count: g.count,
    fill: GRADE_COLORS[g._id] ?? '#94a3b8',
  }));

  const kpiTrend = (dash?.monthlyKpiTrend ?? []).map((m) => ({
    month: `${MONTH_NAMES[m._id.month]} ${String(m._id.year).slice(2)}`,
    score: parseFloat(m.avgScore.toFixed(1)),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Dashboard</h2>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Organization overview for today</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={dash?.overview.totalEmployees ?? 0} icon={Users} subtitle={`${dash?.overview.activeEmployees} active`} />
        <StatCard title="Present Today" value={todayCheckedIn} icon={CalendarCheck} iconColor="text-emerald-600" iconBg="bg-emerald-50" subtitle={`${attendanceRate}% rate · ${totalAbsent} absent`} />
        <StatCard title="Open Tasks" value={pendingTasks + inProgressTasks} icon={CheckSquare} iconColor="text-blue-600" iconBg="bg-blue-50" subtitle={`${taskCompletionRate}% completion rate`} />
        <StatCard title="Avg KPI Score" value={dash?.kpi.avgScore ? `${dash.kpi.avgScore.toFixed(1)}%` : 'N/A'} icon={TrendingUp} iconColor="text-purple-600" iconBg="bg-purple-50" subtitle={`${dash?.kpi.count ?? 0} reviews this month`} />
      </div>

      {/* Row 2: Department bar + Attendance pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader title="Employees by Department" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData} barSize={32} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="deptGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="name" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
              <Bar dataKey="count" fill="url(#deptGrad)" radius={[6, 6, 0, 0]} name="Employees" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Today's Attendance" />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={attendancePieData} cx="50%" cy="50%" innerRadius={52} outerRadius={82} dataKey="value" paddingAngle={3} strokeWidth={0}>
                {attendancePieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 3: Task distribution + KPI grade distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Task Distribution" />
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={taskPieData} cx="50%" cy="50%" outerRadius={78} dataKey="value" paddingAngle={3} strokeWidth={0}>
                {taskPieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="KPI Grade Distribution" subtitle="All finalized reviews" />
          {gradeDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gradeDist} barSize={44} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
                <XAxis dataKey="grade" tick={{ ...getAxisTickStyle(), fontSize: 13, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Count">
                  {gradeDist.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">No finalized KPI reviews yet</div>
          )}
        </Card>
      </div>

      {/* Row 4: Monthly KPI trend + Quick stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader title="KPI Score Trend" subtitle="6-month organization average" />
          {kpiTrend.length > 1 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={kpiTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="kpiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
                <XAxis dataKey="month" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
                <Area type="monotone" dataKey="score" name="Avg Score" stroke="#6366f1" strokeWidth={2.5} fill="url(#kpiGrad)" dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">Not enough data for trend</div>
          )}
        </Card>

        <Card>
          <CardHeader title="Quick Stats" />
          <div className="space-y-3">
            {[
              { label: 'Pending Leave Requests', value: dash?.overview.pendingLeaves ?? 0, icon: Umbrella, color: 'text-amber-500' },
              { label: 'Late Arrivals Today', value: totalLate, icon: Clock, color: 'text-orange-500' },
              { label: 'KPI Reviews This Month', value: dash?.kpi.count ?? 0, icon: TrendingUp, color: 'text-purple-500' },
              { label: 'Grade A Employees', value: gradeDist.find((g) => g.grade === 'A')?.count ?? 0, icon: Award, color: 'text-emerald-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-700/50">
                <div className="flex items-center gap-2.5">
                  <item.icon size={16} className={item.color} />
                  <span className="text-sm text-gray-600 dark:text-slate-300">{item.label}</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-slate-100">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{attendanceRate}%</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Attendance Rate</p>
            </div>
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{taskCompletionRate}%</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Task Completion</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
