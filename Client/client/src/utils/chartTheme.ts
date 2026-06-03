export const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#ec4899'];

export const GRADE_COLORS: Record<string, string> = {
  A: '#10b981', B: '#6366f1', C: '#f59e0b', D: '#f97316', F: '#ef4444',
};

export function getTooltipStyle() {
  const isDark = document.documentElement.classList.contains('dark');
  return {
    background: isDark ? '#1e293b' : '#ffffff',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    borderRadius: '10px',
    fontSize: '12px',
    color: isDark ? '#f1f5f9' : '#1e293b',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    padding: '10px 14px',
  };
}

export function getGridColor() {
  return document.documentElement.classList.contains('dark') ? '#1e293b' : '#f1f5f9';
}

export function getAxisTickStyle() {
  const isDark = document.documentElement.classList.contains('dark');
  return { fontSize: 11, fill: isDark ? '#64748b' : '#94a3b8' };
}
