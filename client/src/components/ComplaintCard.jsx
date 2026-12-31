import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { MapPin, Building2, Tag, Hash, Camera, ArrowRight, ThumbsUp } from 'lucide-react';

export default function ComplaintCard({ complaint }) {
  const thumb = complaint.images?.[0]?.url;

  return (
    <Link
      to={`/complaints/${complaint._id}`}
      className="group flex flex-col sm:flex-row gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-gov-card transition-all hover:border-teal-400/70 hover:shadow-gov-hover"
    >
      <div className="relative h-44 sm:h-28 sm:w-32 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-200 dark:border-slate-800 dark:bg-brandDark-800">
        {thumb ? (
          <img
            src={thumb}
            alt={complaint.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400 dark:text-slate-500">
            <Camera className="h-6 w-6" />
            <span className="text-[11px] font-medium">No photo</span>
          </div>
        )}
        <div className="absolute top-2 left-2 sm:hidden">
          <StatusBadge status={complaint.status} />
        </div>
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-semibold text-gov-800 dark:bg-brandDark-800 dark:text-gov-200">
                <Hash className="h-3 w-3" />
                {complaint.trackingId}
              </span>
              <PriorityBadge priority={complaint.priority} />
            </div>
            <div className="hidden sm:block">
              <StatusBadge status={complaint.status} />
            </div>
          </div>

          <h3 className="mt-2 font-display text-base font-bold text-slate-900 group-hover:text-gov-700 dark:text-white dark:group-hover:text-gov-300 transition-colors line-clamp-1">
            {complaint.title}
          </h3>

          <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {complaint.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2.5 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
              <Tag className="h-3.5 w-3.5 text-gov-600 dark:text-gov-400" />
              {complaint.category}
            </span>

            {complaint.department?.name && (
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {complaint.department.name}
              </span>
            )}

            {complaint.location?.address && (
              <span className="inline-flex items-center gap-1 max-w-[200px] truncate">
                <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                <span className="truncate">{complaint.location.address}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {complaint.supportCount > 0 && (
              <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                <ThumbsUp className="h-3.5 w-3.5" />
                {complaint.supportCount}
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-semibold text-teal-700 group-hover:text-teal-800 group-hover:translate-x-0.5 transition-transform">
              View <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
