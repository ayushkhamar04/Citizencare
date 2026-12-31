import { CheckCircle2, Clock, UserCheck, Wrench, ShieldCheck } from 'lucide-react';

const STAGE_ICON_MAP = {
  'Complaint Submitted': Clock,
  'Department Assigned': UserCheck,
  'Officer Accepted': UserCheck,
  'Officer Assigned': UserCheck,
  'Work Started': Wrench,
  'In Progress': Wrench,
  'Repair Completed': CheckCircle2,
  Resolved: CheckCircle2,
  'Citizen Verified': ShieldCheck,
};

const RESOLVED_STAGES = new Set(['Repair Completed', 'Resolved', 'Citizen Verified']);

export default function ComplaintTimeline({ timeline = [] }) {
  return (
    <ol className="relative border-l-2 border-slate-200 ml-4 space-y-5">
      {timeline.map((entry, i) => {
        const isLatest = i === timeline.length - 1;
        const isResolved = RESOLVED_STAGES.has(entry.stage);
        const Icon = STAGE_ICON_MAP[entry.stage] || Clock;

        const nodeClass = isResolved
          ? 'border-emerald-600 bg-emerald-50 text-emerald-700 ring-4 ring-emerald-500/15'
          : isLatest
          ? 'border-teal-600 bg-teal-50 text-teal-700 ring-4 ring-teal-500/15'
          : 'border-navy-200 bg-white text-navy-700';

        const cardClass = isResolved
          ? 'border-emerald-200 bg-emerald-50/50'
          : 'border-slate-200 bg-slate-50';

        return (
          <li key={i} className="relative pl-6">
            <span
              className={`absolute -left-[17px] top-1 flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-sm ${nodeClass}`}
            >
              <Icon className="h-4 w-4" />
            </span>

            <div className={`rounded-xl border p-4 space-y-1 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`font-display text-sm font-bold ${isResolved ? 'text-emerald-800' : 'text-navy-900'}`}>
                  {entry.stage}
                </p>
                <span className="text-[11px] font-mono text-slate-500">
                  {new Date(entry.timestamp).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {entry.note && (
                <p className="text-xs text-slate-700 leading-relaxed">
                  {entry.note}
                </p>
              )}
            </div>
          </li>
        );
      })}

      {timeline.length === 0 && (
        <p className="text-sm text-slate-500 pl-4">No timeline updates recorded yet.</p>
      )}
    </ol>
  );
}
