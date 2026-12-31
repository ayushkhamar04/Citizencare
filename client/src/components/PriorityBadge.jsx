import { AlertTriangle, Flame, Activity, Minus } from 'lucide-react';

const PRIORITY_CONFIG = {
  Low: {
    className: 'bg-slate-50 text-slate-600 border-slate-200',
    icon: Minus,
  },
  Medium: {
    className: 'bg-navy-50 text-navy-800 border-navy-200',
    icon: Activity,
  },
  High: {
    className: 'bg-amber-50 text-amber-800 border-amber-300',
    icon: Flame,
  },
  Critical: {
    className: 'bg-red-600 text-white border-red-700',
    icon: AlertTriangle,
  },
};

export default function PriorityBadge({ priority }) {
  const config = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${config.className}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{priority}</span>
    </span>
  );
}
