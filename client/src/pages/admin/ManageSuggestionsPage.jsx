import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { suggestionService } from '../../services/miscServices';
import { ListSkeleton } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';

const STATUS_OPTIONS = ['New', 'Reviewed', 'Planned', 'Declined'];
const CATEGORY_OPTIONS = ['Feature request', 'Bug report', 'General feedback', 'Other'];

const STATUS_CLASS = {
  New: 'border-teal-200 bg-teal-50 text-teal-800',
  Reviewed: 'border-navy-200 bg-navy-50 text-navy-800',
  Planned: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Declined: 'border-slate-300 bg-slate-100 text-slate-600',
};

const ROLE_CLASS = {
  citizen: 'bg-teal-50 text-teal-800 border-teal-200',
  officer: 'bg-navy-50 text-navy-800 border-navy-200',
  admin: 'bg-navy-900 text-white border-navy-900',
};

export default function ManageSuggestionsPage() {
  const [suggestions, setSuggestions] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    suggestionService
      .list(filters)
      .then((res) => setSuggestions(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, [filters]);

  const handleStatusChange = async (id, status) => {
    try {
      await suggestionService.updateStatus(id, status);
      toast.success('Suggestion status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Manage Suggestions
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Review feedback and improvement proposals submitted by citizens, officers, and admins.
        </p>
      </div>

      <div className="panel-card flex flex-wrap gap-3 p-3.5">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="form-input w-auto py-2 text-xs font-medium"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="form-input w-auto py-2 text-xs font-medium"
        >
          <option value="">All categories</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        {loading ? (
          <ListSkeleton />
        ) : suggestions.length === 0 ? (
          <EmptyState
            title="No suggestions found"
            description="Suggestions submitted by citizens and staff will appear here."
          />
        ) : (
          <div className="space-y-3">
            {suggestions.map((s) => (
              <div key={s._id} className="panel-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-brandDark-800 dark:text-slate-200">
                      {s.category}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_CLASS[s.status] || STATUS_CLASS.Declined}`}>
                      {s.status}
                    </span>
                  </div>
                  <select
                    value={s.status}
                    onChange={(e) => handleStatusChange(s._id, e.target.value)}
                    className="form-input w-auto py-1.5 text-xs font-semibold"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{s.message}</p>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span className={`rounded-md border px-2 py-0.5 font-semibold capitalize ${ROLE_CLASS[s.user?.role] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {s.user?.role || 'unknown'}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">{s.user?.name || 'Unknown user'}</span>
                  <span>&middot;</span>
                  <span>{s.user?.email}</span>
                  <span>&middot;</span>
                  <span className="font-mono">{new Date(s.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
