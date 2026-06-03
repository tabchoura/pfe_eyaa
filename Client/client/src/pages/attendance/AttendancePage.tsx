import { useState } from 'react';
import { LogIn, LogOut, Clock, Download } from 'lucide-react';
import { exportCsv } from '@/utils/exportCsv';
import { useAuthStore } from '@/store/authStore';
import { useAttendance, useMyTodayAttendance, useClockIn, useClockOut } from '@/hooks/useAttendance';
import Card, { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge, { statusBadge } from '@/components/ui/Badge';
import type { Attendance } from '@/types';
import { formatDate, formatTime } from '@/utils/formatDate';

export default function AttendancePage() {
  const user = useAuthStore((s) => s.user);
  const [page, setPage] = useState(1);
  const isEmployee = user?.role === 'employee';

  const { data: result, isLoading } = useAttendance({ page, limit: 15 }, isEmployee);
  const { data: todayRecord } = useMyTodayAttendance();
  const clockInMut = useClockIn();
  const clockOutMut = useClockOut();

  const hasClockedIn = !!todayRecord?.clockIn;
  const hasClockedOut = !!todayRecord?.clockOut;

  const columns = [
    { key: 'date', header: 'Date', render: (a: Attendance) => formatDate(a.date) },
    ...(!isEmployee ? [{
      key: 'employee', header: 'Employee',
      render: (a: Attendance) => (
        <div>
          <p className="font-medium text-sm">{a.employeeId?.firstName} {a.employeeId?.lastName}</p>
          <p className="text-xs text-gray-400">{a.employeeId?.department}</p>
        </div>
      ),
    }] : []),
    {
      key: 'clockIn', header: 'Clock In',
      render: (a: Attendance) => a.clockIn
        ? <span className="text-emerald-600 font-medium">{formatTime(a.clockIn)}</span>
        : <span className="text-gray-400">—</span>,
    },
    {
      key: 'clockOut', header: 'Clock Out',
      render: (a: Attendance) => a.clockOut
        ? <span className="text-gray-700 dark:text-slate-200">{formatTime(a.clockOut)}</span>
        : <span className="text-gray-400">—</span>,
    },
    {
      key: 'workHours', header: 'Hours',
      render: (a: Attendance) => a.workHours
        ? <span className="font-medium">{a.workHours}h</span>
        : <span className="text-gray-400">—</span>,
    },
    {
      key: 'status', header: 'Status',
      render: (a: Attendance) => <Badge variant={statusBadge(a.status)}>{a.status.replace('_', ' ')}</Badge>,
    },
    {
      key: 'overtime', header: 'Overtime',
      render: (a: Attendance) => a.isOvertime
        ? <Badge variant="purple">+{a.overtimeHours}h OT</Badge>
        : <span className="text-gray-400">—</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Attendance</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {isEmployee && (
        <Card>
          <CardHeader title="Today's Clock" subtitle="Record your daily work hours" />
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
              <Clock size={16} className="text-indigo-500" />
              {hasClockedIn && todayRecord?.clockIn
                ? <span>Clocked in at <strong>{formatTime(todayRecord.clockIn)}</strong></span>
                : <span>Not clocked in yet</span>}
            </div>

            {hasClockedIn && !hasClockedOut && (
              <div className="flex items-center gap-1.5 text-sm text-amber-600">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                Currently working
              </div>
            )}

            {hasClockedOut && todayRecord?.clockOut && (
              <div className="flex items-center gap-1.5 text-sm text-emerald-600 font-medium">
                ✓ Done — {todayRecord.workHours}h logged today
              </div>
            )}

            <div className="ml-auto flex gap-2">
              <Button
                size="sm"
                onClick={() => clockInMut.mutate(undefined)}
                loading={clockInMut.isPending}
                disabled={hasClockedIn}
              >
                <LogIn size={14} /> Clock In
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => clockOutMut.mutate(undefined)}
                loading={clockOutMut.isPending}
                disabled={!hasClockedIn || hasClockedOut}
              >
                <LogOut size={14} /> Clock Out
              </Button>
            </div>
          </div>
        </Card>
      )}

      <Card padding={false}>
        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-slate-100">Attendance Records</h3>
          <div className="flex items-center gap-3">
            {result?.pagination && (
              <span className="text-sm text-gray-500 dark:text-slate-400">{result.pagination.total} total records</span>
            )}
            {(result?.data?.length ?? 0) > 0 && (
              <button
                onClick={() => exportCsv(
                  'attendance',
                  ['Date', 'Employee', 'Department', 'Clock In', 'Clock Out', 'Hours', 'Status', 'Overtime'],
                  (result?.data ?? []).map((a) => [
                    formatDate(a.date),
                    `${a.employeeId?.firstName ?? ''} ${a.employeeId?.lastName ?? ''}`.trim(),
                    a.employeeId?.department ?? '',
                    a.clockIn ? formatTime(a.clockIn) : '',
                    a.clockOut ? formatTime(a.clockOut) : '',
                    a.workHours ?? '',
                    a.status,
                    a.isOvertime ? `${a.overtimeHours}h` : '',
                  ])
                )}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-slate-400 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
              >
                <Download size={13} /> Export CSV
              </button>
            )}
          </div>
        </div>
        <DataTable
          columns={columns}
          data={result?.data ?? []}
          loading={isLoading}
          keyExtractor={(a) => a._id}
          emptyMessage="No attendance records found"
        />
        {result?.pagination && <Pagination pagination={result.pagination} onPageChange={setPage} />}
      </Card>
    </div>
  );
}
