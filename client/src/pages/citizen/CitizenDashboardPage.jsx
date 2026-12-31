import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import ComplaintCard from '../../components/ComplaintCard';
import { ListSkeleton } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import StatCard from '../../components/StatCard';
import { STATUSES } from '../../utils/constants';
import { PlusCircle, Search, Filter } from 'lucide-react';

export default function CitizenDashboardPage() {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      complaintService
        .list({ ...filters, page: pagination.page, limit: 8 })
        .then((res) => {
          setComplaints(res.data || []);
          setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
        })
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [filters, pagination.page]);

  const countActive = complaints.filter((c) => ['Pending', 'Assigned', 'In Progress'].includes(c.status)).length;
  const countResolved = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            My Citizen Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track your submitted civic reports, inspect repair progress, and confirm completed work.
          </p>
        </div>
        <Link to="/citizen/new" className="btn-primary self-start sm:self-auto">
          <PlusCircle className="h-4 w-4" />
          <span>Report New Issue</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total My Reports" value={pagination.total ?? complaints.length} accent="civic" />
        <StatCard label="Active (This Page)" value={countActive} accent="amber" />
        <StatCard label="Resolved (This Page)" value={countResolved} accent="emerald" />
      </div>

      <div className="panel-card flex flex-col items-stretch gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.search}
            onChange={(e) => {
              setFilters({ ...filters, search: e.target.value });
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            placeholder="Search by title, description, or tracking ID..."
            className="form-input border-slate-200 bg-slate-50 pl-10 py-2 dark:bg-brandDark-800"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="hidden h-4 w-4 text-slate-400 sm:block" />
          <select
            value={filters.status}
            onChange={(e) => {
              setFilters({ ...filters, status: e.target.value });
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="form-input w-full sm:w-44 py-2 font-medium"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <ListSkeleton />
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No reports found"
            description="Spot a pothole, broken streetlight, or garbage issue? Submit a report to track it live."
            actionLabel="Report an Issue"
            actionTo="/citizen/new"
          />
        ) : (
          complaints.map((c) => <ComplaintCard key={c._id} complaint={c} />)
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          {Array.from({ length: pagination.pages }).map((_, i) => (
            <button
              type="button"
              key={i}
              onClick={() => setPagination((p) => ({ ...p, page: i + 1 }))}
              className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                pagination.page === i + 1
                  ? 'bg-teal-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-navy-50'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
