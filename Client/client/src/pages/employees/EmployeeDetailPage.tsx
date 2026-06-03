import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, Phone, Calendar, DollarSign, Award, Sparkles } from 'lucide-react';
import { employeesApi } from '@/api/employees.api';
import { kpisApi } from '@/api/kpis.api';
import { analyticsApi } from '@/api/analytics.api';
import { useAuthStore } from '@/store/authStore';
import Card, { CardHeader } from '@/components/ui/Card';
import Badge, { statusBadge } from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import { formatDate } from '@/utils/formatDate';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { getGridColor, getAxisTickStyle } from '@/utils/chartTheme';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-xl px-3 py-2.5 text-xs">
      {label && <p className="font-semibold text-gray-700 dark:text-slate-300 mb-1.5">{label}</p>}
      {payload.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
          <span className="text-gray-500 dark:text-slate-400">{item.name}:</span>
          <span className="font-medium text-gray-800 dark:text-slate-200">{item.value}%</span>
        </div>
      ))}
    </div>
  );
}

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const canViewAI = user?.role === 'admin' || user?.role === 'manager';
  const [summaryVisible, setSummaryVisible] = useState(false);

  const { data: empRes, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeesApi.getById(id!),
    enabled: !!id,
  });

  const { data: trendRes } = useQuery({
    queryKey: ['kpi-trend', id],
    queryFn: () => kpisApi.getTrend(id!),
    enabled: !!id,
  });

  const { data: aiRes, isLoading: aiLoading, error: aiError, refetch: fetchSummary } = useQuery({
    queryKey: ['ai-summary', id],
    queryFn: () => analyticsApi.getAISummary(id!),
    enabled: false,
    retry: false,
  });

  const emp = empRes?.data?.data;
  const trend = trendRes?.data?.data ?? [];

  const trendData = [...trend].reverse().map((k) => ({
    period: formatDate(k.periodStart),
    score: k.totalScore,
    grade: k.grade,
  }));

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!emp) return <div className="text-center py-20 text-gray-400">Employee not found</div>;

  const gradeColor: Record<string, string> = { A: 'green', B: 'blue', C: 'yellow', D: 'yellow', F: 'red' };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 transition-colors">
          <ArrowLeft size={16} /> Back
        </button>
        {canViewAI && (
          <Button
            size="sm"
            variant={summaryVisible ? 'secondary' : 'primary'}
            onClick={() => {
              if (!summaryVisible) { setSummaryVisible(true); fetchSummary(); }
              else setSummaryVisible(false);
            }}
          >
            <Sparkles size={14} />
            {summaryVisible ? 'Hide AI Summary' : 'Generate AI Summary'}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl font-bold text-indigo-600">{emp.firstName[0]}{emp.lastName[0]}</span>
            </div>
            <h2 className="font-bold text-gray-900 dark:text-slate-100 text-lg">{emp.firstName} {emp.lastName}</h2>
            <p className="text-gray-500 dark:text-slate-400 text-sm">{emp.position}</p>
            <div className="mt-2">
              <Badge variant={statusBadge(emp.employmentStatus)}>{emp.employmentStatus.replace('_', ' ')}</Badge>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 space-y-2 text-sm text-left">
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                <span className="font-mono text-xs bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded text-indigo-600 dark:text-indigo-400">{emp.employeeCode}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400"><Mail size={14} /> {emp.userId?.email}</div>
              {emp.phone && <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400"><Phone size={14} /> {emp.phone}</div>}
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400"><Calendar size={14} /> Hired {formatDate(emp.hireDate)}</div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400"><DollarSign size={14} /> ${emp.salary.toLocaleString()} / mo</div>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader title="Employment Details" />
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Department', value: emp.department },
                { label: 'Position', value: emp.position },
                { label: 'Manager', value: emp.managerId?.email ?? '—' },
                { label: 'Role', value: emp.userId?.role },
                { label: 'Annual Leave Left', value: `${emp.annualLeaveBalance} days` },
                { label: 'Sick Leave Left', value: `${emp.sickLeaveBalance} days` },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-gray-400 dark:text-slate-500 text-xs mb-0.5">{item.label}</p>
                  <p className="font-medium text-gray-800 dark:text-slate-200 capitalize">{item.value}</p>
                </div>
              ))}
            </div>
          </Card>

          {emp.skills.length > 0 && (
            <Card>
              <CardHeader title="Skills" />
              <div className="flex flex-wrap gap-2">
                {emp.skills.map((s) => <Badge key={s} variant="indigo">{s}</Badge>)}
              </div>
            </Card>
          )}
        </div>
      </div>

      {summaryVisible && (
        <Card>
          <CardHeader
            title="AI Performance Summary"
            subtitle={`Generated for ${emp.firstName} ${emp.lastName}`}
            action={
              <div className="flex items-center gap-1.5 text-xs text-indigo-500 dark:text-indigo-400 font-medium">
                <Sparkles size={13} /> Powered by Groq · Llama 3.1
              </div>
            }
          />
          {aiLoading ? (
            <div className="flex items-center justify-center gap-3 py-8 text-sm text-gray-500 dark:text-slate-400">
              <Spinner size="sm" /> Generating summary…
            </div>
          ) : aiError ? (
            <p className="text-sm text-red-500 dark:text-red-400 py-2">
              {(aiError as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to generate summary. Make sure GROQ_API_KEY is set on the server.'}
            </p>
          ) : aiRes?.data?.data?.summary ? (
            <div className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {aiRes.data.data.summary}
            </div>
          ) : null}
        </Card>
      )}

      {trendData.length > 0 && (
        <Card>
          <CardHeader title="KPI Score Trend" subtitle="Performance over recent periods" action={
            <div className="flex items-center gap-2">
              {trend[0] && (
                <Badge variant={(gradeColor[trend[0].grade] ?? 'gray') as 'green' | 'blue' | 'yellow' | 'red' | 'gray'}>
                  <Award size={10} className="mr-1" /> Grade {trend[0].grade}
                </Badge>
              )}
            </div>
          } />
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="empTrendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={getGridColor()} vertical={false} />
              <XAxis dataKey="period" tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={getAxisTickStyle()} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="score" name="KPI Score" stroke="#6366f1" strokeWidth={2.5} fill="url(#empTrendGrad)" dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
