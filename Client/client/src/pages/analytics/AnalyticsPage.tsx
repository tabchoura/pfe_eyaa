import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { analyticsApi } from '@/api/analytics.api';
import { useMe } from '@/hooks/useAuth';
import Card, { CardHeader } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import { Gift, AlertTriangle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { getTooltipStyle, getGridColor, getAxisTickStyle } from '@/utils/chartTheme';

/* ─── Shared chart helpers ─── */
function ChartTooltip({ active, payload, label, formatter }: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
  formatter?: (v: number, n: string) => string;
}) {
  if (!active || !payload?.length) return null;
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

const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];
const GRADE_COLORS: Record<string, string> = { A: '#10b981', B: '#6366f1', C: '#f59e0b', D: '#f97316', F: '#ef4444' };
const GRADE_VARIANTS: Record<string, 'green' | 'indigo' | 'yellow' | 'red'> = {
  A: 'green', B: 'indigo', C: 'yellow', D: 'yellow', F: 'red',
};
const SENTIMENT_COLORS: Record<string, string> = {
  positive: '#10b981',
  neutral: '#6366f1',
  needs_improvement: '#ef4444',
};

interface TaskStat { _id: string; count: number }
interface TopPerformer { _id: string; latestScore: number; grade: string; name: string; employeeCode: string; department: string }
interface BonusRecord {
  _id: string; type: 'bonus' | 'sanction'; reason: string;
  amount?: number; deductionAmount?: number; description: string;
  effectiveDate: string; isAcknowledged: boolean;
}
interface AttendanceMonth {
  _id: { year: number; month: number };
  totalDays: number; presentDays: number; lateDays: number;
  totalHours: number; overtimeHours: number;
}
interface KPIScore { totalScore: number; grade: string; period: string; periodStart: string; metrics: { name: string; target: number; actual: number; weight: number; score: number }[] }
interface SentimentEntry { _id: string; count: number }
interface LeaveStatEntry { _id: string; count: number; totalDays: number }

function StatBubble({ label, value, color, sub }: { label: string; value: string | number; color: string; sub?: string }) {
  return (
    <div className={`text-center p-4 rounded-xl ${color}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-1 opacity-80">{label}</p>
      {sub && <p className="text-xs mt-0.5 opacity-60">{sub}</p>}
    </div>
  );
}

function TopPerformersList({ performers, title }: { performers: TopPerformer[]; title: string }) {
  if (!performers.length) {
    return (
      <Card>
        <CardHeader title={title} />
        <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No KPI data yet</div>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader title={title} subtitle="Ranked by latest KPI score" />
      <div className="space-y-2">
        {performers.map((p, idx) => (
          <div key={p._id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-slate-700/50">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-orange-400' : 'bg-indigo-300 dark:bg-indigo-700'}`}>
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{p.name || 'Unknown'}</p>
              <p className="text-xs text-gray-400 dark:text-slate-500">{p.employeeCode} · {p.department}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-800 dark:text-slate-200">{p.latestScore.toFixed(1)}</span>
              <Badge variant={GRADE_VARIANTS[p.grade] ?? 'indigo'}>{p.grade}</Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function FeedbackSentimentChart({ data, title }: { data: SentimentEntry[]; title: string }) {
  const mapped = data.map((d) => ({ name: d._id.replace('_', ' '), value: d.count, color: SENTIMENT_COLORS[d._id] ?? '#94a3b8' }));
  if (!mapped.length) return null;
  return (
    <Card>
      <CardHeader title={title} />
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={mapped} barSize={44} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
          <XAxis dataKey="name" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
          <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Feedback">
            {mapped.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

/* ─── ADMIN VIEW ─── */
function AdminAnalytics({ dash }: { dash: Record<string, unknown> }) {
  const byDept = (dash.byDepartment as { _id: string; count: number }[] ?? [])
    .map((d) => ({ name: d._id, count: d.count }));
  const kpiTrend = (dash.monthlyKpiTrend as { _id: { year: number; month: number }; avgScore: number }[] ?? [])
    .map((m) => ({ month: `${MONTH_NAMES[m._id.month]} ${String(m._id.year).slice(2)}`, score: parseFloat(m.avgScore.toFixed(1)) }));
  const gradeDist = (dash.kpiGradeDistribution as { _id: string; count: number }[] ?? [])
    .map((g) => ({ grade: g._id, count: g.count }));
  const orgTop = (dash.orgTopPerformers as TopPerformer[] ?? []);
  const leaveStats = (dash.leaveStats as { _id: string; count: number }[] ?? []);
  const kpi = dash.kpi as { avgScore: number; count: number } ?? { avgScore: 0, count: 0 };
  const overview = dash.overview as { totalEmployees: number; activeEmployees: number; pendingLeaves: number } ?? {};

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Organization Analytics</h2>

      {/* Overview bubbles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBubble label="Total Employees" value={overview.totalEmployees ?? 0} color="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300" />
        <StatBubble label="Active" value={overview.activeEmployees ?? 0} color="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300" />
        <StatBubble label="Pending Leaves" value={overview.pendingLeaves ?? 0} color="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300" />
        <StatBubble label="Avg KPI Score" value={`${kpi.avgScore.toFixed(1)}`} sub={`${kpi.count} reviews`} color="bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Headcount by Department" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byDept} barSize={28} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="name" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Employees">
                {byDept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Task Status Distribution" />
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={(dash.tasks as TaskStat[] ?? []).map((t) => ({ name: t._id.replace('_', ' '), value: t.count }))}
                cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4} strokeWidth={0}
              >
                {(dash.tasks as TaskStat[] ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="KPI Score Trend" subtitle="6-month organization average" />
          {kpiTrend.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={kpiTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="kpiTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
                <XAxis dataKey="month" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}`} />} />
                <Area type="monotone" dataKey="score" name="Avg Score" stroke="#6366f1" strokeWidth={2.5} fill="url(#kpiTrendGrad)" dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">Not enough data for trend</div>
          )}
        </Card>

        <Card>
          <CardHeader title="KPI Grade Distribution" />
          {gradeDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={gradeDist} barSize={44} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
                <XAxis dataKey="grade" tick={{ ...getAxisTickStyle(), fontSize: 14, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Count">
                  {gradeDist.map((g, i) => <Cell key={i} fill={GRADE_COLORS[g.grade] ?? '#94a3b8'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">No finalized KPI data</div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopPerformersList performers={orgTop} title="Org-wide Top Performers" />

        {/* Leave status breakdown */}
        <Card>
          <CardHeader title="Leave Requests — All Time" />
          {leaveStats.length > 0 ? (
            <div className="space-y-3 pt-2">
              {leaveStats.map((ls) => {
                const colors: Record<string, string> = {
                  pending: 'bg-amber-500', approved: 'bg-emerald-500',
                  rejected: 'bg-red-500', cancelled: 'bg-gray-400',
                };
                const total = leaveStats.reduce((s, l) => s + l.count, 0);
                const pct = total > 0 ? Math.round((ls.count / total) * 100) : 0;
                return (
                  <div key={ls._id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize font-medium text-gray-700 dark:text-slate-300">{ls._id}</span>
                      <span className="text-gray-500 dark:text-slate-400">{ls.count} <span className="text-xs">({pct}%)</span></span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full">
                      <div className={`h-full rounded-full ${colors[ls._id] ?? 'bg-indigo-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No leave data</div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ─── MANAGER VIEW ─── */
function ManagerAnalytics({ team }: { team: Record<string, unknown> }) {
  const taskStats = (team.taskStats as TaskStat[] ?? []).map((t) => ({ name: t._id.replace('_', ' '), value: t.count }));
  const attendanceStats = (team.attendanceStats as TaskStat[] ?? []).map((a) => ({ name: a._id.replace('_', ' '), value: a.count }));
  const topPerformers = (team.topPerformers as TopPerformer[] ?? []);
  const teamKpiSummary = team.teamKpiSummary as { avgScore: number; count: number } ?? { avgScore: 0, count: 0 };
  const kpiGradeDist = (team.kpiGradeDistribution as { _id: string; count: number }[] ?? []).map((g) => ({ grade: g._id, count: g.count }));
  const teamKpiTrend = (team.teamKpiTrend as { _id: { year: number; month: number }; avgScore: number }[] ?? [])
    .map((m) => ({ month: `${MONTH_NAMES[m._id.month]} ${String(m._id.year).slice(2)}`, score: parseFloat(m.avgScore.toFixed(1)) }));
  const feedbackSentiment = (team.feedbackSentiment as SentimentEntry[] ?? []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Team Analytics</h2>
        <Badge variant="indigo">Team size: {String(team.teamSize ?? 0)}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatBubble label="Avg KPI Score" value={`${teamKpiSummary.avgScore.toFixed(1)}`} color="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300" />
        <StatBubble label="KPI Reviews" value={teamKpiSummary.count} color="bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300" />
        <StatBubble label="Team Members" value={String(team.teamSize ?? 0)} color="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Team Task Distribution" />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={taskStats} cx="50%" cy="50%" outerRadius={82} dataKey="value" paddingAngle={3} strokeWidth={0}>
                {taskStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="This Month's Attendance" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={attendanceStats} barSize={36} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="name" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Days">
                {attendanceStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopPerformersList performers={topPerformers} title="Top Performers" />

        <Card>
          <CardHeader title="Team KPI Grade Distribution" />
          {kpiGradeDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={kpiGradeDist} barSize={44} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
                <XAxis dataKey="grade" tick={{ ...getAxisTickStyle(), fontSize: 14, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Count">
                  {kpiGradeDist.map((g, i) => <Cell key={i} fill={GRADE_COLORS[g.grade] ?? '#94a3b8'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">No finalized KPI data</div>
          )}
        </Card>
      </div>

      {/* Team KPI trend over time */}
      <Card>
        <CardHeader title="Team KPI Score Trend" subtitle="6-month average" />
        {teamKpiTrend.length > 1 ? (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={teamKpiTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="teamKpiGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="month" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip formatter={(v) => `${v}`} />} />
              <Area type="monotone" dataKey="score" name="Team Avg" stroke="#10b981" strokeWidth={2.5} fill="url(#teamKpiGrad)" dot={{ fill: '#10b981', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">Not enough trend data yet</div>
        )}
      </Card>

      {feedbackSentiment.length > 0 && (
        <FeedbackSentimentChart data={feedbackSentiment} title="Team Feedback Sentiment" />
      )}
    </div>
  );
}

/* ─── EMPLOYEE VIEW ─── */
function EmployeeAnalytics({ emp }: { emp: Record<string, unknown> }) {
  const attendanceHistory = (emp.attendanceHistory as AttendanceMonth[] ?? []).map((a) => ({
    month: `${MONTH_NAMES[a._id.month]} ${a._id.year}`,
    present: a.presentDays,
    late: a.lateDays,
    hours: parseFloat((a.totalHours ?? 0).toFixed(1)),
  }));
  const kpiHistory = (emp.kpiHistory as KPIScore[] ?? []).slice().reverse().map((k) => ({
    period: k.periodStart ? MONTH_NAMES[new Date(k.periodStart).getMonth() + 1] : '',
    score: k.totalScore,
  }));
  const taskStats = (emp.taskStats as TaskStat[] ?? []).map((t) => ({ name: t._id.replace('_', ' '), value: t.count }));
  const bonusHistory = (emp.bonusHistory as BonusRecord[] ?? []);
  const perfSummary = emp.performanceSummary as {
    attendanceRate: number; taskCompletionRate: number; avgKpiScore: number; compositeScore: number;
  } ?? { attendanceRate: 0, taskCompletionRate: 0, avgKpiScore: 0, compositeScore: 0 };
  const feedbackSentiment = (emp.feedbackSentiment as SentimentEntry[] ?? []);
  const leaveStats = (emp.leaveStats as LeaveStatEntry[] ?? []);
  const deptRank = emp.deptRank as { rank: number | null; total: number } | undefined;
  const profile = emp.profile as { department: string; annualLeaveBalance: number; sickLeaveBalance: number } | undefined;

  // Last finalized KPI metrics breakdown
  const lastKpi = (emp.kpiHistory as KPIScore[] ?? [])[0];
  const lastMetrics = lastKpi?.metrics ?? [];

  const approvedDays = leaveStats.find((l) => l._id === 'approved')?.totalDays ?? 0;
  const pendingCount = leaveStats.find((l) => l._id === 'pending')?.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">My Performance Analytics</h2>
          {profile && (
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{profile.department}</p>
          )}
        </div>
        {deptRank?.rank && (
          <div className="text-center bg-indigo-50 dark:bg-indigo-900/20 rounded-xl px-4 py-2.5">
            <p className="text-xs text-indigo-500 dark:text-indigo-400 font-medium">Dept. Rank</p>
            <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
              #{deptRank.rank} <span className="text-sm font-normal opacity-60">/ {deptRank.total}</span>
            </p>
          </div>
        )}
      </div>

      {/* Performance summary — 4 bubbles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBubble label="Attendance Rate" value={`${perfSummary.attendanceRate}%`} color="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300" />
        <StatBubble label="Task Completion" value={`${perfSummary.taskCompletionRate}%`} color="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300" />
        <StatBubble label="Avg KPI Score" value={perfSummary.avgKpiScore > 0 ? `${perfSummary.avgKpiScore}` : 'N/A'} color="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300" />
        <StatBubble
          label="Composite Score"
          value={perfSummary.compositeScore > 0 ? `${perfSummary.compositeScore}` : 'N/A'}
          sub="50% KPI · 30% Att · 20% Tasks"
          color="bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300"
        />
      </div>

      {/* Leave balance */}
      {profile && (
        <Card>
          <CardHeader title="Leave Overview" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{profile.annualLeaveBalance}</p>
              <p className="text-xs mt-1 text-emerald-600 dark:text-emerald-400 opacity-80">Annual days left</p>
            </div>
            <div className="text-center p-3 bg-sky-50 dark:bg-sky-900/20 rounded-xl">
              <p className="text-2xl font-bold text-sky-700 dark:text-sky-300">{profile.sickLeaveBalance}</p>
              <p className="text-xs mt-1 text-sky-600 dark:text-sky-400 opacity-80">Sick days left</p>
            </div>
            <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{approvedDays}</p>
              <p className="text-xs mt-1 text-amber-600 dark:text-amber-400 opacity-80">Days taken this year</p>
            </div>
            <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
              <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{pendingCount}</p>
              <p className="text-xs mt-1 text-orange-600 dark:text-orange-400 opacity-80">Pending requests</p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Attendance Trend (6 months)" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={attendanceHistory} barSize={18} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="month" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="present" fill="#10b981" name="Present" radius={[4, 4, 0, 0]} />
              <Bar dataKey="late" fill="#f59e0b" name="Late" radius={[4, 4, 0, 0]} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="KPI Score History" />
          {kpiHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={kpiHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="empKpiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
                <XAxis dataKey="period" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}`} />} />
                <Area type="monotone" dataKey="score" name="KPI Score" stroke="#6366f1" strokeWidth={2.5} fill="url(#empKpiGrad)" dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-sm">No KPI data yet</div>
          )}
        </Card>

        <Card>
          <CardHeader title="My Tasks Overview" />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={taskStats} cx="50%" cy="50%" innerRadius={55} outerRadius={82} dataKey="value" paddingAngle={3} strokeWidth={0}>
                {taskStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Monthly Work Hours" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={attendanceHistory} barSize={28} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="month" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip formatter={(v) => `${v}h`} />} cursor={{ fill: 'rgba(139,92,246,0.05)' }} />
              <Bar dataKey="hours" fill="url(#hoursGrad)" name="Hours worked" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Latest KPI metrics breakdown */}
      {lastMetrics.length > 0 && (
        <Card>
          <CardHeader title="Latest KPI — Metrics Breakdown" subtitle={lastKpi.period ? `${lastKpi.period} period` : undefined} />
          <div className="space-y-4 pt-1">
            {lastMetrics.map((m, i) => {
              const achievement = Math.min(Math.round((m.actual / m.target) * 100), 150);
              const capped = Math.min(achievement, 100);
              const color = achievement >= 100 ? 'bg-emerald-500' : achievement >= 75 ? 'bg-indigo-500' : achievement >= 50 ? 'bg-amber-500' : 'bg-red-500';
              return (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-800 dark:text-slate-200">{m.name}</span>
                    <span className="text-gray-500 dark:text-slate-400 text-xs">
                      {m.actual}/{m.target} · <b>{achievement}%</b> achieved · weight {m.weight}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${capped}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Feedback sentiment */}
      {feedbackSentiment.length > 0 && (
        <Card>
          <CardHeader title="Feedback Received" />
          <div className="flex gap-3 flex-wrap pt-1">
            {feedbackSentiment.map((s) => {
              const colors: Record<string, string> = {
                positive: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300',
                neutral: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300',
                needs_improvement: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300',
              };
              return (
                <div key={s._id} className={`flex-1 min-w-[120px] text-center p-4 rounded-xl ${colors[s._id] ?? 'bg-gray-50'}`}>
                  <p className="text-2xl font-bold">{s.count}</p>
                  <p className="text-xs mt-1 capitalize opacity-80">{s._id.replace('_', ' ')}</p>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Bonus / Sanction timeline */}
      {bonusHistory.length > 0 && (
        <Card>
          <CardHeader title="Bonuses & Sanctions History" subtitle="Last 10 records" />
          <div className="space-y-2">
            {bonusHistory.map((b) => (
              <div key={b._id} className={`flex items-start gap-3 p-3 rounded-lg border ${b.type === 'bonus' ? 'border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-red-100 dark:border-red-900/40 bg-red-50/50 dark:bg-red-900/10'}`}>
                <div className={`mt-0.5 flex-shrink-0 ${b.type === 'bonus' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                  {b.type === 'bonus' ? <Gift size={16} /> : <AlertTriangle size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold uppercase tracking-wide ${b.type === 'bonus' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{b.type}</span>
                    <span className="text-xs text-gray-400 dark:text-slate-500 capitalize">{b.reason.replace('_', ' ')}</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-slate-300 mt-0.5 truncate">{b.description}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  {b.type === 'bonus' && b.amount != null && (
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">+${b.amount.toLocaleString()}</p>
                  )}
                  {b.type === 'sanction' && b.deductionAmount != null && (
                    <p className="text-sm font-bold text-red-700 dark:text-red-400">-${b.deductionAmount.toLocaleString()}</p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{new Date(b.effectiveDate).toLocaleDateString()}</p>
                  {!b.isAcknowledged && (
                    <span className="inline-block mt-1 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded">Unread</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

/* ─── ROOT COMPONENT ─── */
export default function AnalyticsPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';

  const { data: meData } = useMe();
  const employeeProfileId = meData?.profile?._id;

  const { data: dashRes, isLoading: dashLoading } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: analyticsApi.getDashboard,
    enabled: isAdmin,
  });

  const { data: teamRes, isLoading: teamLoading } = useQuery({
    queryKey: ['analytics-team', user?.id],
    queryFn: () => analyticsApi.getTeam(user!.id),
    enabled: isManager,
  });

  const { data: empRes, isLoading: empLoading } = useQuery({
    queryKey: ['analytics-employee-self', employeeProfileId],
    queryFn: () => analyticsApi.getEmployee(employeeProfileId!),
    enabled: isEmployee && !!employeeProfileId,
  });

  if (dashLoading || teamLoading || (isEmployee && empLoading)) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  if (isAdmin) {
    const dash = (dashRes?.data?.data as unknown as Record<string, unknown>) ?? {};
    return <AdminAnalytics dash={dash} />;
  }

  if (isManager) {
    const team = teamRes?.data?.data as Record<string, unknown> ?? {};
    return <ManagerAnalytics team={team} />;
  }

  const emp = empRes?.data?.data as Record<string, unknown> ?? {};
  return <EmployeeAnalytics emp={emp} />;
}
