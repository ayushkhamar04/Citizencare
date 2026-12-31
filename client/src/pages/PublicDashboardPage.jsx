import { useEffect, useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { dashboardService } from '../services/miscServices';
import StatCard from '../components/StatCard';
import MapView from '../components/MapView';
import { Spinner } from '../components/Loaders';
import { ShieldCheck, Filter, MapPin, BarChart3, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildSixMonthSeries(monthlyTrend = []) {
  const lookup = new Map();
  monthlyTrend.forEach((m) => {
    if (m?._id?.year && m?._id?.month) {
      lookup.set(`${m._id.year}-${m._id.month}`, m);
    }
  });

  const now = new Date();
  const labels = [];
  const submitted = [];
  const resolved = [];

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const entry = lookup.get(`${year}-${month}`);
    labels.push(`${MONTH_NAMES[month - 1]} ${String(year).slice(-2)}`);
    submitted.push(entry?.submitted || 0);
    resolved.push(entry?.resolved || 0);
  }

  return { labels, submitted, resolved };
}

export default function PublicDashboardPage() {
  const [data, setData] = useState(null);
  const [mapPoints, setMapPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([dashboardService.getPublic(), dashboardService.getMapData()])
      .then(([dashboardRes, mapRes]) => {
        setData(dashboardRes.data);
        setMapPoints(mapRes.data || []);
      })
      .catch(() => setError('Public dashboard data could not be loaded right now.'))
      .finally(() => setLoading(false));
  }, []);

  const trendSeries = useMemo(
    () => buildSixMonthSeries(data?.monthlyTrend || []),
    [data?.monthlyTrend]
  );

  if (loading) return <Spinner label="Loading public transparency dashboard..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="panel-card p-8 space-y-2">
          <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
          <h2 className="font-display text-lg font-bold text-navy-900">Dashboard Unavailable</h2>
          <p className="text-sm text-slate-600">{error || 'No transparency data is available yet.'}</p>
        </div>
      </div>
    );
  }

  const { counters = {}, departmentPerformance = [], topIssues = [], recentlyResolved = [] } = data;

  const filteredMapPoints =
    selectedCategory === 'All' ? mapPoints : mapPoints.filter((p) => p.category === selectedCategory);

  const deptLabels = departmentPerformance.map((d) => d.name);
  const deptResolvedData = departmentPerformance.map((d) => d.stats?.resolvedComplaints || 0);
  const deptTotalData = departmentPerformance.map((d) => d.stats?.totalComplaints || 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
            <ShieldCheck className="h-4 w-4 text-teal-600" /> Open Governance &amp; Accountability
          </div>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Public Transparency Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live civic issue statistics, department performance, and map records. Open to everyone without login.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <Filter className="h-4 w-4 text-slate-500" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="form-input w-auto py-2 font-semibold"
          >
            <option value="All">All Categories ({mapPoints.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total Reports" value={counters.total || 0} accent="civic" />
        <StatCard label="Pending Review" value={counters.pending || 0} accent="red" />
        <StatCard label="In Progress" value={counters.inProgress || 0} accent="amber" />
        <StatCard label="Resolved" value={counters.resolved || 0} accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 panel-card flex flex-col p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
                <MapPin className="h-5 w-5 text-teal-600" /> Live Incident Map
              </h2>
              <p className="text-xs text-slate-600">
                Showing {filteredMapPoints.length} public report{filteredMapPoints.length === 1 ? '' : 's'}
                {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Pending</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-navy-700" />Assigned</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-teal-600" />In Progress</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Resolved</span>
            </div>
          </div>

          <div className="h-[22rem] w-full flex-1">
            <MapView points={filteredMapPoints} />
          </div>
        </div>

        <div className="lg:col-span-5 panel-card flex flex-col justify-between p-5 space-y-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <TrendingUp className="h-5 w-5 text-teal-600" /> Monthly Submitted vs. Resolved
            </h2>
            <p className="text-xs text-slate-600">Trailing 6-month report volume and completion trend</p>
          </div>
          <div className="relative h-72 w-full">
            <Line
              data={{
                labels: trendSeries.labels,
                datasets: [
                  {
                    label: 'Submitted',
                    data: trendSeries.submitted,
                    borderColor: '#0f2744',
                    backgroundColor: 'rgba(15, 39, 68, 0.08)',
                    pointBackgroundColor: '#0f2744',
                    pointRadius: 4,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.35,
                  },
                  {
                    label: 'Resolved',
                    data: trendSeries.resolved,
                    borderColor: '#16a34a',
                    backgroundColor: 'rgba(22, 163, 74, 0.1)',
                    pointBackgroundColor: '#16a34a',
                    pointRadius: 4,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.35,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: '#1e293b', boxWidth: 12, font: { family: 'Inter', size: 12, weight: '600' } },
                  },
                },
                scales: {
                  x: { grid: { display: false }, ticks: { color: '#475569', font: { family: 'Inter', size: 11 } } },
                  y: {
                    beginAtZero: true,
                    ticks: { color: '#475569', precision: 0, font: { family: 'Inter', size: 11 } },
                    grid: { color: '#e2e8f0' },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 panel-card p-5 space-y-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <BarChart3 className="h-5 w-5 text-navy-800" /> Department Performance Breakdown
            </h2>
            <p className="text-xs text-slate-600">
              Total received complaints compared with resolved repairs per active department
            </p>
          </div>

          {deptLabels.length > 0 ? (
            <div className="relative h-72 w-full">
              <Bar
                data={{
                  labels: deptLabels,
                  datasets: [
                    {
                      label: 'Total Received',
                      data: deptTotalData,
                      backgroundColor: '#0f2744',
                      borderRadius: 4,
                      maxBarThickness: 36,
                    },
                    {
                      label: 'Resolved',
                      data: deptResolvedData,
                      backgroundColor: '#16a34a',
                      borderRadius: 4,
                      maxBarThickness: 36,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { color: '#1e293b', boxWidth: 12, font: { family: 'Inter', size: 12, weight: '600' } },
                    },
                  },
                  scales: {
                    x: { grid: { display: false }, ticks: { color: '#475569', font: { family: 'Inter', size: 11 } } },
                    y: {
                      beginAtZero: true,
                      ticks: { color: '#475569', precision: 0, font: { family: 'Inter', size: 11 } },
                      grid: { color: '#e2e8f0' },
                    },
                  },
                }}
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-500">
              No active departments recorded yet.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 panel-card p-5 space-y-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <AlertCircle className="h-5 w-5 text-teal-600" /> Top Reported Categories
            </h2>
            <p className="text-xs text-slate-600">Highest volume civic issue categories</p>
          </div>

          {topIssues.length > 0 ? (
            <ul className="space-y-2.5">
              {topIssues.map((issue, idx) => (
                <li
                  key={issue._id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-navy-900 text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="truncate font-semibold text-navy-900">{issue._id}</span>
                  </div>
                  <span className="shrink-0 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                    {issue.count} {issue.count === 1 ? 'report' : 'reports'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">No issue categories have been reported yet.</p>
          )}
        </div>
      </div>

      <div className="panel-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Recently Resolved Repairs
          </h2>
          <span className="text-xs font-semibold text-slate-500">Latest {recentlyResolved.length} closed tickets</span>
        </div>

        {recentlyResolved.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyResolved.map((c) => (
              <div key={c._id} className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-navy-900">{c.trackingId}</span>
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    Resolved
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-navy-900 line-clamp-1">{c.title}</h3>
                <p className="text-xs text-slate-600">Category: {c.category}</p>
                <p className="border-t border-emerald-200/80 pt-2 text-xs font-medium text-emerald-800">
                  Closed: {c.resolvedAt ? new Date(c.resolvedAt).toLocaleDateString() : 'Recently'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">No resolved repairs have been published yet.</p>
        )}
      </div>
    </div>
  );
}
