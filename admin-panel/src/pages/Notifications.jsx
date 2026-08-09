import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, Clock, CheckCheck } from 'lucide-react';
import { PageHeader, Btn } from '../components/ui';
import { getNotifications } from '../services/api';

const iconMap = { success: CheckCircle2, warning: AlertTriangle, info: Info };
const colorMap = { success: 'text-emerald-600', warning: 'text-amber-600', info: 'text-blue-600' };

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => { getNotifications().then(r => { if (r.success) setNotifications(r.data); }); }, []);

  const markRead = (id) => { setNotifications(p => p.map(n => n.id === id ? { ...n, isUnread: false } : n)); };
  const markAll = () => { setNotifications(p => p.map(n => ({ ...n, isUnread: false }))); };

  const unreadCount = notifications.filter(n => n.isUnread).length;
  const filtered = filter === 'unread' ? notifications.filter(n => n.isUnread) : notifications;

  return (
    <div className="space-y-5 page-enter max-w-3xl">
      <PageHeader title="Notifications" subtitle="System alerts and session updates">
        <Btn icon={CheckCheck} variant="secondary" onClick={markAll}>Mark all as read</Btn>
      </PageHeader>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button type="button" onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${filter==='all'?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>
          All ({notifications.length})
        </button>
        <button type="button" onClick={() => setFilter('unread')}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${filter==='unread'?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>
          Unread {unreadCount > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[9px] font-bold">{unreadCount}</span>}
        </button>
      </div>

      {/* Notification list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <CheckCircle2 className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-400">All caught up!</p>
          </div>
        ) : (
          filtered.map(n => {
            const Icon = iconMap[n.type] || Info;
            return (
              <div key={n.id} onClick={() => markRead(n.id)}
                className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer hover:shadow-sm ${n.isUnread ? 'bg-white border-indigo-200/80 shadow-sm' : 'bg-white border-slate-200'}`}>
                <div className={`p-2 rounded-lg shrink-0 ${n.type === 'success' ? 'bg-emerald-50' : n.type === 'warning' ? 'bg-amber-50' : 'bg-blue-50'}`}>
                  <Icon className={`w-4 h-4 ${colorMap[n.type] || 'text-blue-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    {n.isUnread && <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-400 font-medium mt-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" />{n.time}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
