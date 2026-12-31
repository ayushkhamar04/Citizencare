import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { MapPin, User, Shield, ThumbsUp, Camera } from 'lucide-react';

export default function AdminComplaintCard({ complaint }) {
  const reportedPhoto = complaint.images?.[0]?.url;
  const repairPhoto = complaint.repairPhotos?.[0]?.url;
  const hasOfficer = Boolean(complaint.assignedOfficer?.name);
  const hasDepartment = Boolean(complaint.department?.name);

  return (
    <Link
      to={`/complaints/${complaint._id}`}
      className="group flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-gov-card transition-all hover:border-teal-400/70 hover:shadow-gov-hover sm:flex-row"
    >
      <div className="flex shrink-0 gap-2">
        <PhotoThumb src={reportedPhoto} label="Reported" tone="gov" />
        {complaint.status === 'Resolved' && (
          <PhotoThumb src={repairPhoto} label="Repaired" tone="emerald" />
        )}
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-gov-700 dark:text-white dark:group-hover:text-gov-300 transition-colors">
              {complaint.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
              {complaint.supportCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-brandDark-800 dark:text-slate-200">
                  <ThumbsUp className="h-3 w-3 text-gov-600 dark:text-gov-400" />
                  {complaint.supportCount}
                </span>
              )}
            </div>
          </div>

          <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {complaint.description}
          </p>

          {complaint.location?.address && (
            <div className="mt-2 flex items-center gap-1 text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
              <span className="truncate">{complaint.location.address}</span>
            </div>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-brandDark-800">
            <User className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Reported by</p>
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {complaint.citizen?.name || 'Anonymous'}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${
              hasOfficer
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : hasDepartment
                ? 'border-navy-200 bg-navy-50 text-navy-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <Shield className="h-4 w-4 opacity-80 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                {hasOfficer ? 'Assigned Officer' : 'Department'}
              </p>
              {hasOfficer ? (
                <p className="truncate text-xs font-semibold">
                  {complaint.assignedOfficer.name}
                  <span className="font-normal opacity-80"> &middot; {complaint.department?.name}</span>
                </p>
              ) : hasDepartment ? (
                <p className="truncate text-xs font-semibold">
                  {complaint.department.name} &middot; Awaiting officer
                </p>
              ) : (
                <p className="text-xs font-semibold">Not assigned</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold">{complaint.trackingId}</span>
          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 dark:border-slate-700 dark:bg-brandDark-800 dark:text-slate-200">
            {complaint.category}
          </span>
        </div>
      </div>
    </Link>
  );
}

function PhotoThumb({ src, label, tone = 'gov' }) {
  const badgeClass = tone === 'emerald' ? 'bg-emerald-600' : 'bg-navy-900';
  return (
    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-brandDark-800">
      {src ? (
        <img src={src} alt={label} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
          <Camera className="h-4 w-4" />
          <span>No photo</span>
        </div>
      )}
      <span
        className={`absolute bottom-0 left-0 right-0 ${badgeClass} py-0.5 text-center text-[9px] font-bold text-white uppercase tracking-wider`}
      >
        {label}
      </span>
    </div>
  );
}
