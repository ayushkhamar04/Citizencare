import { FileText, Clock, Wrench, CheckCircle2 } from 'lucide-react';

const ACCENT_MAP = {
  civic: {
    icon: FileText,
    bar: 'bg-navy-800',
    iconWrap: 'border-navy-100 bg-navy-50 text-navy-800',
    value: 'text-navy-900',
  },
  red: {
    icon: Clock,
    bar: 'bg-amber-500',
    iconWrap: 'border-amber-200 bg-amber-50 text-amber-700',
    value: 'text-navy-900',
  },
  amber: {
    icon: Wrench,
    bar: 'bg-teal-600',
    iconWrap: 'border-teal-200 bg-teal-50 text-teal-700',
    value: 'text-navy-900',
  },
  emerald: {
    icon: CheckCircle2,
    bar: 'bg-emerald-600',
    iconWrap: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    value: 'text-emerald-700',
  },
};

export default function StatCard({ label, value, accent = 'civic', subtitle = null }) {
  const cfg = ACCENT_MAP[accent] || ACCENT_MAP.civic;
  const Icon = cfg.icon;

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-gov-card transition-all hover:border-slate-300 hover:shadow-gov-hover">
      <div className={`absolute top-0 left-0 right-0 h-1 ${cfg.bar}`} />
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label}
        </span>
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${cfg.iconWrap}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <p className={`mt-3 font-display text-3xl font-extrabold tracking-tight ${cfg.value}`}>
        {value ?? 0}
      </p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}
