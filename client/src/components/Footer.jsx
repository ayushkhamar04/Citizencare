import { Link } from 'react-router-dom';
import { Landmark } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto bg-navy-900 text-slate-300 border-t-4 border-teal-600">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy-900 shadow-sm">
                <Landmark className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="font-display text-base font-extrabold uppercase tracking-wider text-white">
                  Civic<span className="text-teal-400">Fix</span> Portal
                </span>
                <p className="text-[11px] text-slate-300">
                  Centralized Civic Issue Redress And Monitoring System
                </p>
              </div>
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-slate-300">
              A 24&times;7 digital portal enabling citizens to report local infrastructure issues, monitor department progress openly, and verify completed repairs with photo proof.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li><Link to="/" className="hover:text-teal-300 hover:underline transition-colors">Home</Link></li>
              <li><Link to="/dashboard" className="hover:text-teal-300 hover:underline transition-colors">View Status / Public Board</Link></li>
              <li><Link to="/register" className="hover:text-teal-300 hover:underline transition-colors">Register &amp; Report Issue</Link></li>
              <li><Link to="/suggestions" className="hover:text-teal-300 hover:underline transition-colors">Suggestions &amp; Feedback</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Information</h3>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li><Link to="/about" className="hover:text-teal-300 hover:underline transition-colors">About &amp; Departments</Link></li>
              <li><Link to="/blog" className="hover:text-teal-300 hover:underline transition-colors">Recent Updates &amp; Blog</Link></li>
              <li><a href="/#faqs" className="hover:text-teal-300 hover:underline transition-colors">FAQs / Help</a></li>
              <li><Link to="/login" className="hover:text-teal-300 hover:underline transition-colors">Sign In</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-navy-950 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-[11px] text-slate-300 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CivicFix Municipal Portal. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            All Portal Services Operational
          </p>
        </div>
      </div>
    </footer>
  );
}
