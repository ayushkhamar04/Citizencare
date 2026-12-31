import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';

export default function EmptyState({ title, description, actionLabel, onAction, actionTo }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-brandDark-900">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gov-50 text-gov-700 dark:bg-brandDark-800 dark:text-gov-300">
        <ClipboardList className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">{description}</p>
      )}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className="btn-primary mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
