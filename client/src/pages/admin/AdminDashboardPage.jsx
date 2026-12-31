import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/miscServices';
import StatCard from '../../components/StatCard';
import { Spinner } from '../../components/Loaders';
import {
  ShieldCheck,
  FileText,
  Users,
  Building2,
  BarChart2,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardService
      .getPublic()
      .then((res) => setData(res.data))
      .catch(() => setError('Could not load dashboard metrics.'));
  }, []);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="panel-card p-8 text-sm text-red-700">{error}</div>
      </div>
    );
  }
  if (!data) return <Spinner label="Loading admin command center..." />;

  const { counters = {}, departmentPerformance = [] } = data;

  const ADMIN_MODULES = [
    {
      title: 'Manage Complaints',
      desc: 'Inspect all submitted civic reports, officer assignments, and repair proof photos.',
      to: '/admin/complaints',
      icon: FileText,
      tone: 'bg-navy-50 text-navy-800',
    },
    {
      title: 'Users & Officers',
      desc: 'Provision officer accounts, reassign departments, and manage account status.',
      to: '/admin/users',
      icon: Users,
      tone: 'bg-teal-50 text-teal-700',
    },
    {
      title: 'Manage Departments',
      desc: 'Configure municipal departments, contact details, and category routing rules.',
      to: '/admin/departments',
      icon: Building2,
      tone: 'bg-navy-50 text-navy-800',
    },
    {
      title: 'Analytics & Reports',
      desc: 'Review volume trends, category breakdowns, and average resolution times.',
      to: '/admin/analytics',
      icon: BarChart2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Suggestions',
      desc: 'Triage feedback and feature proposals submitted by citizens and officers.',
      to: '/admin/suggestions',
      icon: Lightbulb,
      tone: 'bg-teal-50 text-teal-700',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gov-700 dark:text-gov-300">
          <ShieldCheck className="h-4 w-4" /> System Administration
        </div>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Admin Command Center
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Executive overview of municipal complaints, department workload, and portal operations.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total Reports" value={counters.total || 0} accent="civic" />
        <StatCard label="Pending Review" value={counters.pending || 0} accent="red" />
        <StatCard label="In Progress" value={counters.inProgress || 0} accent="amber" />
        <StatCard label="Resolved Repairs" value={counters.resolved || 0} accent="emerald" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link key={mod.title} to={mod.to} className="group bento-card flex flex-col justify-between p-6">
              <div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${mod.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-gov-700 dark:text-white dark:group-hover:text-gov-300 transition-colors">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {mod.desc}
                </p>
              </div>

              <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-gov-700 dark:text-gov-300">
                <span>Open Module</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="panel-card p-6 space-y-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Building2 className="h-5 w-5 text-gov-700 dark:text-gov-300" /> Department Performance Summary
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Complaint volume, resolution counts, and completion rates per active department
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-xs font-bold uppercase tracking-wider text-slate-700 dark:bg-brandDark-800 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Resolved</th>
                <th className="px-4 py-3">Avg. Resolution</th>
                <th className="px-4 py-3 text-right">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {departmentPerformance.map((d) => {
                const total = d.stats?.totalComplaints || 0;
                const resolved = d.stats?.resolvedComplaints || 0;
                const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;

                return (
                  <tr key={d._id} className="hover:bg-slate-50 dark:hover:bg-brandDark-800/60 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{d.name}</td>
                    <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">{total}</td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-700">{resolved}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {d.stats?.avgResolutionHours || 0} hrs
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          rate >= 70
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : rate >= 40
                            ? 'border-teal-200 bg-teal-50 text-teal-800'
                            : 'border-navy-200 bg-navy-50 text-navy-800'
                        }`}
                      >
                        {rate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              {departmentPerformance.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No active departments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
