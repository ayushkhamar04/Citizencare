import { Clock, UserCheck, Wrench, CheckCircle2, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  Pending: {
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Clock,
  },
  Assigned: {
    className: 'bg-navy-50 text-navy-800 border-navy-200',
    icon: UserCheck,
  },
  'In Progress': {
    className: 'bg-teal-50 text-teal-800 border-teal-200',
    icon: Wrench,
  },
  Resolved: {
    className: 'bg-emerald-50 text-emerald-700 border-emerald-300',
    icon: CheckCircle2,
  },
  Rejected: {
    className: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Rejected;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${config.className}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{status}</span>
    </span>
  );
}
