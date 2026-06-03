import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User, Sun, Moon } from 'lucide-react';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/authStore';
import { useMe } from '@/hooks/useAuth';
import { useDarkMode } from '@/hooks/useDarkMode';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import NotificationBell from '@/components/ui/NotificationBell';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/attendance': 'Attendance',
  '/tasks': 'Tasks',
  '/leaves': 'Leave Management',
  '/kpis': 'KPI Reviews',
  '/analytics': 'Analytics',
  '/bonuses': 'Bonuses & Sanctions',
};

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const qc = useQueryClient();
  const { data: meData } = useMe();
  const { isDark, toggle } = useDarkMode();

  const title =
    Object.entries(pageTitles).find(([path]) => location.pathname.startsWith(path))?.[1] ||
    'EPMS';

  const displayName = meData?.profile
    ? `${meData.profile.firstName} ${meData.profile.lastName}`
    : meData?.user?.email ?? '';

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      clearAuth();
      qc.clear();
      navigate('/login');
      toast.success('Logged out successfully');
    }
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-6 flex-shrink-0">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{title}</h1>

      <div className="flex items-center gap-1">
        <button
          onClick={toggle}
          className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationBell />

        {displayName && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-700 rounded-lg ml-1">
            <User size={14} className="text-gray-400 dark:text-slate-400" />
            <span className="text-sm text-gray-700 dark:text-slate-200 font-medium">{displayName}</span>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors ml-1"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}
