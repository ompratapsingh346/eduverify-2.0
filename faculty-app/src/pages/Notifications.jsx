import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, CheckCircle2, AlertTriangle, Info, Clock } from 'lucide-react';
import TopBar from '../components/TopBar';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { getNotifications } from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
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

  const handleMarkSingle = (id) => {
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
    <div className="flex flex-col min-h-screen bg-slate-50">
      <TopBar title="Notifications & Department Alerts" subtitle="Official logs, session receipts & low attendance notices" />

      <div className="p-6 sm:p-8 space-y-6 max-w-4xl mx-auto w-full">
        {/* Actions Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white border border-slate-200 shadow-2xs text-xs">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                filter === 'all' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                filter === 'unread' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200 transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all as read</span>
            </button>
          )}
        </div>

        {/* Notifications List */}
        {loading ? (
          <LoadingSkeleton count={3} />
        ) : error ? (
          <ErrorState onRetry={fetchNotifs} />
        ) : filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((item) => {
              const isSuccess = item.type === 'success';
              const isWarning = item.type === 'warning';
              return (
                <div
                  key={item.id}
                  onClick={() => handleMarkSingle(item.id)}
                  className={`p-4 sm:p-5 rounded-3xl border transition-all cursor-pointer ${
                    item.isUnread
                      ? 'bg-white border-indigo-300/80 shadow-xs'
                      : 'bg-white/80 border-slate-200 shadow-2xs opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isSuccess
                          ? 'bg-emerald-50 text-emerald-600'
                          : isWarning
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {isSuccess ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : isWarning ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <Info className="w-5 h-5" />
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight m-0">{item.title}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{item.time}</span>
                          </span>
                          {item.isUnread && (
                            <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.message}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You have read all recent alerts and verification receipts."
          />
        )}
      </div>
    </div>
  );
}
