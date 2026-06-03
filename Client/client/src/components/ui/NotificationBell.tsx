import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarX, AlertCircle, Gift } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi, type NotificationItem } from '@/api/notifications.api';

const TYPE_ICONS = {
  leave: CalendarX,
  task: AlertCircle,
  bonus: Gift,
};

const TYPE_COLORS = {
  leave: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20',
  task: 'text-red-500 bg-red-50 dark:bg-red-900/20',
  bonus: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20',
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.get,
    refetchInterval: 60_000,
    select: (res) => res.data.data,
  });

  const total = data?.total ?? 0;
  const items = data?.items ?? [];

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleItemClick = (item: NotificationItem) => {
    setOpen(false);
    navigate(item.link);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
        title="Notifications"
      >
        <Bell size={18} />
        {total > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
            {total > 9 ? '9+' : total}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
            <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Notifications</p>
            {total > 0 && <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{total} item{total > 1 ? 's' : ''} need attention</p>}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-slate-500">
              <Bell size={24} className="mb-2 opacity-40" />
              <p className="text-sm">All caught up</p>
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto">
              {items.map((item, i) => {
                const Icon = TYPE_ICONS[item.type];
                return (
                  <button
                    key={i}
                    onClick={() => handleItemClick(item)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${TYPE_COLORS[item.type]}`}>
                      <Icon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 dark:text-slate-200 leading-snug">{item.message}</p>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 capitalize">{item.type} · click to view</p>
                    </div>
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold flex items-center justify-center">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
