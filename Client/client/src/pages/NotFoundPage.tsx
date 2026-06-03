import { useNavigate } from 'react-router-dom';
import { Home, MoveLeft } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
      <div className="text-center max-w-md px-6">
        <p className="text-8xl font-black text-indigo-100 dark:text-indigo-900/50 leading-none select-none">404</p>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-2 mb-3">Page not found</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            <MoveLeft size={15} /> Go back
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Home size={15} /> Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
