import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import EmployeesPage from '@/pages/employees/EmployeesPage';
import EmployeeDetailPage from '@/pages/employees/EmployeeDetailPage';
import NewEmployeePage from '@/pages/employees/NewEmployeePage';
import AttendancePage from '@/pages/attendance/AttendancePage';
import TasksPage from '@/pages/tasks/TasksPage';
import LeavesPage from '@/pages/leaves/LeavesPage';
import KPIsPage from '@/pages/kpis/KPIsPage';
import AnalyticsPage from '@/pages/analytics/AnalyticsPage';
import BonusSanctionsPage from '@/pages/bonuses/BonusSanctionsPage';
import NotFoundPage from '@/pages/NotFoundPage';
import ProfilePage from '@/pages/profile/ProfilePage';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/new" element={<NewEmployeePage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/leaves" element={<LeavesPage />} />
          <Route path="/kpis" element={<KPIsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/bonuses" element={<BonusSanctionsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
