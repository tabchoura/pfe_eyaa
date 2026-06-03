import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, CalendarCheck, CheckSquare,
  Umbrella, TrendingUp, BarChart3, Zap, Gift,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const allLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'manager', 'employee'] },
  { to: '/employees', icon: Users, label: 'Employees', roles: ['admin', 'manager'] },
  { to: '/attendance', icon: CalendarCheck, label: 'Attendance', roles: ['admin', 'manager', 'employee'] },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks', roles: ['admin', 'manager', 'employee'] },
  { to: '/leaves', icon: Umbrella, label: 'Leaves', roles: ['admin', 'manager', 'employee'] },
  { to: '/kpis', icon: TrendingUp, label: 'KPIs', roles: ['admin', 'manager', 'employee'] },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['admin', 'manager', 'employee'] },
  { to: '/bonuses', icon: Gift, label: 'Bonuses', roles: ['admin', 'manager', 'employee'] },
];

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const [collapsed, setCollapsed] = useState(() =>
    localStorage.getItem('sidebar-collapsed') === 'true'
  );

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar-collapsed', String(next));
      return next;
    });
  };

  const links = allLinks.filter((l) => user && l.roles.includes(user.role));

  return (
    <aside
      className={`${collapsed ? 'w-[68px]' : 'w-60'} bg-slate-900 flex flex-col flex-shrink-0 transition-[width] duration-200 ease-in-out overflow-hidden`}
    >
      {/* Logo */}
      <div className={`flex items-center h-16 border-b border-white/10 flex-shrink-0 ${collapsed ? 'justify-center' : 'gap-2.5 px-5'}`}>
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-white font-semibold text-sm leading-none whitespace-nowrap">EPMS</p>
            <p className="text-slate-400 text-xs mt-0.5 whitespace-nowrap">Performance Suite</p>
          </div>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              collapsed
                ? `flex items-center justify-center p-2.5 rounded-lg transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/10'
                  }`
                : `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            <Icon size={17} className="flex-shrink-0" />
            {!collapsed && <span className="whitespace-nowrap">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 pb-2 flex-shrink-0">
        <button
          onClick={toggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex items-center w-full py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors ${
            collapsed ? 'justify-center' : 'gap-2 px-3'
          }`}
        >
          {collapsed ? <ChevronRight size={16} /> : (
            <>
              <ChevronLeft size={16} />
              <span className="text-xs font-medium whitespace-nowrap">Collapse</span>
            </>
          )}
        </button>
      </div>

      {/* User footer */}
      <div className={`px-2 py-3 border-t border-white/10 flex-shrink-0 ${collapsed ? 'flex justify-center' : ''}`}>
        <NavLink
          to="/profile"
          title={collapsed ? `${user?.email} (${user?.role})` : undefined}
          className={({ isActive }) =>
            `hover:bg-white/10 rounded-lg transition-colors ${isActive ? 'bg-white/10' : ''} ${
              collapsed ? 'flex justify-center p-2' : 'flex items-center gap-2.5 px-2 py-2'
            }`
          }
        >
          <div
            className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          >
            {user?.email?.[0]?.toUpperCase()}
          </div>
          {!collapsed && (
            <div className="min-w-0 overflow-hidden">
              <p className="text-white text-xs font-medium truncate">{user?.email}</p>
              <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
            </div>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
