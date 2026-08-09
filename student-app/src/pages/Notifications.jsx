import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import TopHeader from '../components/TopHeader';
import NotificationItem from '../components/NotificationItem';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getNotifications } from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unread'
  const [error, setError] = useState(null);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getNotifications();
      if (res.success) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const handleMarkSingleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isUnread: false } : n))
    );
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return n.isUnread;
    return true;
  });

  const unreadCount = notifications.filter((n) => n.isUnread).length;

  return (
    <div className="flex flex-col min-h-screen">
      <TopHeader title="Notifications" subtitle="Alerts & verification receipts" showGreeting={false} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Actions bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === 'unread'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 py-1.5 px-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* List */}
        {loading ? (
          <LoadingSkeleton type="history" count={4} />
        ) : error ? (
          <ErrorState onRetry={fetchNotifs} />
        ) : filtered.length > 0 ? (
          <div className="space-y-2.5">
            {filtered.map((item, index) => (
              <NotificationItem
                key={item.id}
                notification={item}
                index={index}
                onMarkRead={handleMarkSingleRead}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description={
              filter === 'unread'
                ? "You've read all your recent notifications."
                : 'Your notifications inbox is completely up to date.'
            }
            actionLabel={filter === 'unread' ? 'Show All' : undefined}
            onAction={filter === 'unread' ? () => setFilter('all') : undefined}
          />
        )}
      </div>
    </div>
  );
}
