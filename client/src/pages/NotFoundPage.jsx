import { Link } from 'react-router-dom';
import { FileQuestion, Home, LayoutDashboard } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-gov-700 shadow-sm dark:border-slate-700 dark:bg-brandDark-900 dark:text-gov-300">
        <FileQuestion className="h-8 w-8" />
      </div>

      <p className="mt-5 font-display text-6xl font-extrabold tracking-tight text-gov-800 dark:text-gov-300">
        404
      </p>

      <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
        Page Not Found
      </h1>

      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        The page you requested does not exist or may have been moved.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link to="/dashboard" className="btn-secondary">
          <LayoutDashboard className="h-4 w-4" />
          <span>Public Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
