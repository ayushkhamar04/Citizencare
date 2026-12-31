import { useEffect, useState } from 'react';
import { complaintService } from '../../services/complaintService';
import { analyticsService } from '../../services/miscServices';
import ComplaintCard from '../../components/ComplaintCard';
import MapView from '../../components/MapView';
import StatCard from '../../components/StatCard';
import { ListSkeleton } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import { STATUSES } from '../../utils/constants';
import { Shield, List, MapPin, Search, Filter } from 'lucide-react';

export default function OfficerDashboardPage() {
  const [complaints, setComplaints] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      Promise.all([
        complaintService.list({ ...filters, limit: 50 }),
        analyticsService.resolution(),
      ])
        .then(([complaintsRes, metricsRes]) => {
          setComplaints(complaintsRes.data || []);
          setMetrics(metricsRes.data || null);
        })
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [filters]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gov-700 dark:text-gov-300">
          <Shield className="h-4 w-4" /> Department Dispatch Queue
        </div>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Officer Work Queue
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Review tickets assigned to your department, post progress updates, and attach up to 2 repair proof photos upon completion.
        </p>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Assigned Total" value={metrics.total} accent="civic" />
          <StatCard label="Resolved Repairs" value={metrics.resolved} accent="emerald" />
          <StatCard label="Resolution Rate" value={`${metrics.resolutionRate}%`} accent="emerald" />
          <StatCard label="Avg. Resolution (hrs)" value={metrics.avgResolutionHours} accent="amber" />
        </div>
      )}

      <div className="panel-card flex flex-col items-stretch justify-between gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search by title, description, or tracking ID..."
            className="form-input border-slate-200 bg-slate-50 pl-10 py-2 dark:bg-brandDark-800"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Filter className="hidden h-4 w-4 text-slate-400 sm:block" />
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="form-input w-44 py-2 font-medium"
            >
              <option value="">All Queue Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-brandDark-800">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                view === 'list'
                  ? 'bg-white text-gov-800 shadow-sm dark:bg-brandDark-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setView('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                view === 'map'
                  ? 'bg-white text-gov-800 shadow-sm dark:bg-brandDark-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>

      <div>
        {loading ? (
          <ListSkeleton count={5} />
        ) : view === 'map' ? (
          <div className="panel-card h-[32rem] p-3">
            <MapView points={complaints} />
          </div>
        ) : complaints.length === 0 ? (
          <EmptyState
            title="Your department queue is clear"
            description="No complaints match the current filter criteria."
          />
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
