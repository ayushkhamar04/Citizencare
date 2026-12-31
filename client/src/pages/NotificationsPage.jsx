import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { notificationService } from '../services/miscServices';
import { ListSkeleton } from '../components/Loaders';
import EmptyState from '../components/EmptyState';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    notificationService
      .list()
      .then((res) => setNotifications(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markRead = async (id) => {
    await notificationService.markAsRead(id);
    load();
  };

  const markAllRead = async () => {
    await notificationService.markAllAsRead();
    load();
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            <Bell className="h-6 w-6 text-gov-700 dark:text-gov-300" /> Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}.`
              : 'All caught up with ticket updates.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button type="button" onClick={markAllRead} className="btn-secondary py-2 text-xs">
            <CheckCheck className="h-4 w-4 text-gov-700 dark:text-gov-300" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <div>
        {loading ? (
          <ListSkeleton />
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications yet"
            description="Status updates, officer comments, and repair confirmations will appear here."
          />
        ) : (
          <ul className="space-y-3">
            {notifications.map((n) => (
              <li
                key={n._id}
                className={`rounded-2xl border p-4 shadow-sm transition-colors ${
                  n.isRead
                    ? 'border-slate-200 bg-white'
                    : 'border-teal-200 bg-teal-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-teal-600" />}
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{n.message}</p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    {n.complaint && (
                      <Link
                        to={`/complaints/${n.complaint}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gov-700 hover:underline dark:text-gov-300"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => markRead(n._id)}
                        className="text-xs font-medium text-slate-500 hover:text-gov-700 dark:text-slate-400 dark:hover:text-gov-300"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
