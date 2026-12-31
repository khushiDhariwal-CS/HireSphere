import { useDispatch, useSelector } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../../features/notifications/notificationSlice';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { timeAgo } from '../../utils/formatters';

export const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((state) => state.notifications);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time updates on your applications, interviews, and account.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => dispatch(markAllNotificationsRead())}
          >
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="New application updates and interview invitations will appear here in real time."
        />
      ) : (
        <Card padding="p-0" className="divide-y divide-slate-100 overflow-hidden">
          {items.map((n) => (
            <div
              key={n._id}
              className={`flex items-start justify-between gap-4 p-5 transition-colors ${
                n.isRead ? 'bg-white' : 'bg-brand-50/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-brand-600" />}
                  <h3 className="text-sm font-semibold text-slate-900">{n.title}</h3>
                  <span className="text-xs text-slate-400">{timeAgo(n.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600">{n.message}</p>
                {n.link && (
                  <Link
                    to={n.link}
                    className="inline-block text-xs font-semibold text-brand-600 hover:underline pt-1"
                  >
                    View details →
                  </Link>
                )}
              </div>
              {!n.isRead && (
                <button
                  onClick={() => dispatch(markNotificationRead(n._id))}
                  className="text-xs font-medium text-brand-600 hover:text-brand-700 shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
