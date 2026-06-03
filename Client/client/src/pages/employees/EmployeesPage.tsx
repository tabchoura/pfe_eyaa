import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Download } from 'lucide-react';
import { employeesApi } from '@/api/employees.api';
import { exportCsv } from '@/utils/exportCsv';
import { formatDate } from '@/utils/formatDate';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge, { statusBadge } from '@/components/ui/Badge';
import type { EmployeeProfile } from '@/types';

const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Sales', 'Marketing', 'Operations'];
const STATUSES = ['active', 'probation', 'on_leave', 'terminated'];

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['employees', page, search, department, status],
    queryFn: () => employeesApi.getAll({ page, limit: 10, search: search || undefined, department: department || undefined, employmentStatus: status || undefined }),
  });

  const result = data?.data?.data;

  const handleExport = () => {
    const employees = result?.data ?? [];
    exportCsv(
      'employees',
      ['Code', 'First Name', 'Last Name', 'Email', 'Department', 'Position', 'Status', 'Hire Date', 'Salary'],
      employees.map((e) => [
        e.employeeCode, e.firstName, e.lastName,
        e.userId?.email ?? '', e.department, e.position,
        e.employmentStatus, formatDate(e.hireDate), e.salary,
      ])
    );
  };

  const columns = [
    {
      key: 'employeeCode',
      header: 'Code',
      render: (e: EmployeeProfile) => <span className="font-mono text-xs text-indigo-600 font-medium">{e.employeeCode}</span>,
    },
    {
      key: 'name',
      header: 'Name',
      render: (e: EmployeeProfile) => (
        <div>
          <p className="font-medium text-gray-900">{e.firstName} {e.lastName}</p>
          <p className="text-xs text-gray-400">{e.userId?.email}</p>
        </div>
      ),
    },
    { key: 'department', header: 'Department', render: (e: EmployeeProfile) => e.department },
    { key: 'position', header: 'Position', render: (e: EmployeeProfile) => e.position },
    {
      key: 'employmentStatus',
      header: 'Status',
      render: (e: EmployeeProfile) => (
        <Badge variant={statusBadge(e.employmentStatus)}>
          {e.employmentStatus.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'hireDate',
      header: 'Hire Date',
      render: (e: EmployeeProfile) => <span className="text-gray-500">{formatDate(e.hireDate)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Employees</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{result?.pagination.total ?? 0} total employees</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={handleExport} disabled={!result?.data?.length}>
            <Download size={14} /> Export CSV
          </Button>
          <Button size="sm" onClick={() => navigate('/employees/new')}>
            <Plus size={14} /> Add Employee
          </Button>
        </div>
      </div>

      <Card padding={false}>
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-gray-100 dark:border-slate-700">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search employees..."
              className="w-full pl-8 pr-4 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={department}
            onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>

        <DataTable
          columns={columns}
          data={result?.data ?? []}
          loading={isLoading}
          keyExtractor={(e) => e._id}
          onRowClick={(e) => navigate(`/employees/${e._id}`)}
        />

        {result?.pagination && (
          <Pagination pagination={result.pagination} onPageChange={setPage} />
        )}
      </Card>
    </div>
  );
}
