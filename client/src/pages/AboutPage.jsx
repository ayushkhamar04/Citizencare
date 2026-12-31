import { Link } from 'react-router-dom';
import { CATEGORY_DEPARTMENT_PREVIEW } from '../data/aboutContent';
import { Cpu, Eye, CheckCircle2, ArrowRight, Landmark } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <section className="hero-grid-pattern border-b border-slate-200 px-4 py-14">
        <div className="mx-auto max-w-4xl text-center space-y-4">
          <div className="gov-badge">
            <Landmark className="h-3.5 w-3.5 text-navy-700" />
            <span>Civic Purpose &amp; Municipal Mission</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight leading-tight text-navy-900 sm:text-5xl">
            Civic Reporting Built for Speed &amp; Transparency
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            CivicFix connects residents directly with municipal departments through photo-driven reporting, automated routing, and open SLA accountability.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 space-y-10">
        <div className="panel-card p-7 sm:p-8 space-y-3">
          <h2 className="section-heading">Why CivicFix Was Built</h2>
          <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
            Traditional civic issue reporting is scattered across phone helplines, social media posts, and static web forms that disappear into unmonitored queues. Citizens rarely receive progress updates, and city departments lack clear SLA visibility. CivicFix unifies reporting, tracking, photo proof verification, and public performance dashboards in a single reliable platform.
          </p>
        </div>

        <div className="panel-card p-7 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Cpu className="h-5 w-5 text-teal-300" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">Automated Routing Matrix</h2>
              <p className="text-xs text-slate-600">
                Direct mapping from reported issue categories to municipal departments
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-navy-50 text-xs font-bold uppercase tracking-wider text-navy-800">
                <tr>
                  <th className="px-5 py-3.5">Issue Category</th>
                  <th className="px-5 py-3.5">Assigned Municipal Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {CATEGORY_DEPARTMENT_PREVIEW.map(([cat, dept]) => (
                  <tr key={cat} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-semibold text-navy-900">{cat}</td>
                    <td className="px-5 py-3 font-medium text-slate-700">{dept}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          <div className="text-center">
            <h2 className="section-heading">Core Operational Principles</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              {
                icon: Eye,
                title: 'Transparency by Default',
                desc: 'Public transparency dashboards require no login. Department totals and resolution speed remain openly visible.',
                tone: 'border-navy-100 bg-navy-50 text-navy-800',
              },
              {
                icon: Cpu,
                title: 'Assisted Intelligence',
                desc: 'Image classification helps route reports faster, while citizens can always choose or verify the category manually.',
                tone: 'border-teal-200 bg-teal-50 text-teal-700',
              },
              {
                icon: CheckCircle2,
                title: 'Proof-Based Closure',
                desc: 'Officers upload up to 2 repair proof photos so citizens can inspect completed work and confirm resolution.',
                tone: 'border-emerald-200 bg-emerald-50 text-emerald-700',
              },
            ].map((v) => (
              <div key={v.title} className="panel-card p-6 space-y-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg border ${v.tone}`}>
                  <v.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-navy-900">{v.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-navy-900 p-8 text-center text-white space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Explore Open Data or File a Report</h2>
          <p className="mx-auto max-w-md text-sm text-slate-300">
            Inspect live municipal metrics on the public dashboard, or create a citizen account to submit your first report.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              to="/dashboard"
              className="btn-primary"
            >
              View Public Dashboard
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
