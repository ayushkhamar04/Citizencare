import { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { analyticsService } from '../../services/miscServices';
import StatCard from '../../components/StatCard';
import { Spinner } from '../../components/Loaders';
import { BarChart3, PieChart, Calendar } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Cohesive Navy / Teal / Green / Slate analytics palette
const PALETTE = ['#0f2744', '#0d9488', '#16a34a', '#265082', '#14b8a6', '#22c55e', '#39689f', '#5e8bbd', '#64748b', '#94a3b8'];

export default function AnalyticsPage() {
  const [byDepartment, setByDepartment] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [resolution, setResolution] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.byDepartment(),
      analyticsService.byCategory(),
      analyticsService.monthly(),
      analyticsService.resolution(),
    ])
      .then(([deptRes, catRes, monthlyRes, resRes]) => {
        setByDepartment(deptRes.data || []);
        setByCategory(catRes.data || []);
        setMonthly(monthlyRes.data || []);
        setResolution(resRes.data || null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading analytics..." />;

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#475569', font: { family: 'Inter', size: 11 } } },
      y: { beginAtZero: true, grid: { color: '#e2e8f0' }, ticks: { color: '#475569', precision: 0, font: { family: 'Inter', size: 11 } } },
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-navy-900">
          Analytics &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Complaint distribution by department, category, and trailing monthly volume.
        </p>
      </div>

      {resolution && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Total Complaints" value={resolution.total} accent="civic" />
          <StatCard label="Resolved" value={resolution.resolved} accent="emerald" />
          <StatCard label="Resolution Rate" value={`${resolution.resolutionRate}%`} accent="emerald" />
          <StatCard label="Avg. Resolution (hrs)" value={resolution.avgResolutionHours} accent="amber" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
            <BarChart3 className="h-4 w-4 text-navy-800" /> Complaints by Department
          </h2>
          {byDepartment.length > 0 ? (
            <div className="relative h-72 w-full">
              <Bar
                data={{
                  labels: byDepartment.map((d) => d.department),
                  datasets: [{ label: 'Complaints', data: byDepartment.map((d) => d.count), backgroundColor: '#0f2744', borderRadius: 4, maxBarThickness: 40 }],
                }}
                options={barOptions}
              />
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-500">No department data available yet.</p>
          )}
        </div>

        <div className="panel-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
            <PieChart className="h-4 w-4 text-teal-600" /> Complaints by Category
          </h2>
          {byCategory.length > 0 ? (
            <div className="relative h-72 w-full">
              <Doughnut
                data={{
                  labels: byCategory.map((c) => c._id),
                  datasets: [{ data: byCategory.map((c) => c.count), backgroundColor: PALETTE, borderWidth: 2, borderColor: '#ffffff' }],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: { color: '#1e293b', boxWidth: 12, font: { family: 'Inter', size: 11 } },
                    },
                  },
                }}
              />
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-500">No category data available yet.</p>
          )}
        </div>
      </div>

      <div className="panel-card p-6 space-y-4">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
          <Calendar className="h-4 w-4 text-teal-600" /> Monthly Complaint Volume
        </h2>
        {monthly.length > 0 ? (
          <div className="relative h-72 w-full">
            <Bar
              data={{
                labels: monthly.map((m) => `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`),
                datasets: [{ label: 'Complaints', data: monthly.map((m) => m.count), backgroundColor: '#0d9488', borderRadius: 4, maxBarThickness: 44 }],
              }}
              options={barOptions}
            />
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-slate-500">No monthly trend data available yet.</p>
        )}
      </div>
    </div>
  );
}
