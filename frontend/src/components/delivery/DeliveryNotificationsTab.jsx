import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, AlertCircle, Info, RefreshCw, Clock } from 'lucide-react';
import api from '../../api/axios';

export default function DeliveryNotificationsTab() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const res = await api.get('/delivery/notifications');
      if (res.data) {
        setNotifications(res.data);
      }
    } catch (e) {
      console.warn('Notifications fetch note:', e.message);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(false);
    const interval = setInterval(() => {
      fetchNotifications(true);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Notifications
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            Updates on your deliveries, payments, bonuses, and account status
          </p>
        </div>

        <div className="flex items-center gap-2">
          {notifications.some((n) => !n.isRead) && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-xs text-[#F47B20] hover:underline font-semibold cursor-pointer"
            >
              Mark all as read
            </button>
          )}

          <button
            type="button"
            onClick={() => fetchNotifications(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold border border-white/10 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#F47B20]' : 'text-zinc-400'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center text-xs text-zinc-400">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-zinc-500">
            <Bell className="w-7 h-7 text-zinc-500" />
          </div>
          <h3 className="text-base font-bold text-white">No notifications right now</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            You are all caught up! New delivery updates and payment alerts will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const isSuccess = n.type === 'SUCCESS';
            const isWarning = n.type === 'WARNING';

            return (
              <div
                key={n.id}
                className={`p-4 sm:p-5 rounded-2xl border transition flex items-start gap-3.5 ${
                  n.isRead
                    ? 'bg-[#141417] border-white/10'
                    : 'bg-[#141417] border-[#F47B20]/40 shadow-lg'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    isSuccess
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : isWarning
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-blue-500/15 text-blue-400'
                  }`}
                >
                  {isSuccess ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : isWarning ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </div>

                <div className="space-y-1 min-w-0 flex-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">{n.title}</h4>
                    <span className="text-[11px] text-zinc-500 flex-shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-zinc-500" />
                      {n.time}
                    </span>
                  </div>
                  <p className="text-zinc-400">{n.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
