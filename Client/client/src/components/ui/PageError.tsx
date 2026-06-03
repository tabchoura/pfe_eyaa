import { AlertCircle, RefreshCw } from 'lucide-react';

interface PageErrorProps {
  message?: string;
  onRetry?: () => void;
}

export default function PageError({ message = 'Failed to load data', onRetry }: PageErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
        <AlertCircle size={22} className="text-red-500" />
      </div>
      <div className="text-center">
        <p className="font-medium text-gray-800 dark:text-slate-200">{message}</p>
        <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Please try again</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
        >
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
