import { useEffect, useState } from 'react';
import { complaintService } from '../../services/complaintService';
import { departmentService } from '../../services/miscServices';
import AdminComplaintCard from '../../components/AdminComplaintCard';
import MapView from '../../components/MapView';
import { ListSkeleton } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import { CATEGORIES, STATUSES } from '../../utils/constants';
import { Search, List, MapPin } from 'lucide-react';

export default function ManageComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ category: '', status: '', department: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');

  useEffect(() => {
    departmentService.list().then((res) => setDepartments(res.data || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      complaintService
        .list({ ...filters, page: pagination.page, limit: 12 })
        .then((res) => {
          setComplaints(res.data || []);
          setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
        })
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, pagination.page]);

  const updateFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPagination((p) => ({ ...p, page: 1 }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Manage Complaints
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Review every complaint across departments, including assigned officers and repair proof photos.
        </p>
      </div>

      <div className="panel-card flex flex-wrap items-center gap-3 p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search by title or tracking ID..."
            className="form-input bg-slate-50 pl-10 py-2 dark:bg-brandDark-800"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="form-input w-auto py-2 text-xs font-medium"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="form-input w-auto py-2 text-xs font-medium"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.department}
          onChange={(e) => updateFilter('department', e.target.value)}
          className="form-input w-auto py-2 text-xs font-medium"
        >
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-brandDark-800">
          <button
            type="button"
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              view === 'list'
                ? 'bg-white text-gov-800 shadow-sm dark:bg-brandDark-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            type="button"
            onClick={() => setView('map')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              view === 'map'
                ? 'bg-white text-gov-800 shadow-sm dark:bg-brandDark-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" /> Map
          </button>
        </div>
      </div>

      <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
        {pagination.total} complaint{pagination.total === 1 ? '' : 's'} matching current filters
      </p>

      <div>
        {loading ? (
          <ListSkeleton count={5} />
        ) : view === 'map' ? (
          <div className="panel-card h-[30rem] p-3">
            <MapView points={complaints} />
          </div>
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No complaints match these filters"
            description="Try clearing a filter or searching for a different keyword."
          />
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <AdminComplaintCard key={c._id} complaint={c} />
            ))}
          </div>
        )}
      </div>

      {pagination.pages > 1 && view === 'list' && (
        <div className="flex justify-center gap-2 pt-2">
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
