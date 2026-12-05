import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Star,
  Flame,
  Info,
  Clock,
  Check,
  RefreshCw
} from 'lucide-react';

export default function PartnerNotificationsTab({ restaurant, restaurantId }) {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, UNREAD, ORDERS, REVIEWS

  useEffect(() => {
    if (!activeRestaurantId) return;
    fetchNotifications();
  }, [activeRestaurantId]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/partner/restaurants/${activeRestaurantId}/notifications`);
      if (res.data) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleToggleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'ALL') return true;
    if (filter === 'UNREAD') return !n.read;
    if (filter === 'ORDERS') return n.id.includes('order');
    if (filter === 'REVIEWS') return n.id.includes('review');
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getNotifIcon = (type) => {
    switch (type) {
      case 'ALERT':
        return <Flame className="w-4 h-4 text-[#F47B20]" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'WARNING':
        return <AlertCircle className="w-4 h-4 text-amber-400" />;
      default:
        return <Bell className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#F47B20]" />
            <span>Notifications & Announcements</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Stay updated with new orders, customer reviews, and important platform messages
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer text-xs font-semibold flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All as Read</span>
            </button>
          )}

          <button
            type="button"
            onClick={fetchNotifications}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer"
            title="Refresh Notifications"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 pb-1">
        {[
          { id: 'ALL', label: 'All Notifications', count: notifications.length },
          { id: 'UNREAD', label: 'Unread', count: unreadCount, highlight: unreadCount > 0 },
          { id: 'ORDERS', label: 'Order Alerts' },
          { id: 'REVIEWS', label: 'Customer Reviews' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              filter === tab.id
                ? 'bg-[#F47B20]/15 text-[#F47B20] font-bold border border-[#F47B20]/30'
                : tab.highlight
                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-white/10 text-zinc-300">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="text-center py-16 text-zinc-500 text-xs flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
          <span>Loading notifications...</span>
        </div>
      ) : filteredNotifs.length === 0 ? (
        <div className="bg-[#18181f]/80 rounded-2xl p-12 text-center border border-white/10 shadow-lg space-y-2">
          <Bell className="w-10 h-10 text-zinc-600 mx-auto" />
          <h4 className="text-sm font-bold text-white">No notifications</h4>
          <p className="text-xs text-zinc-400">You are all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifs.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleToggleRead(notif.id)}
              className={`p-4 rounded-2xl border transition cursor-pointer flex items-start justify-between gap-4 ${
                !notif.read
                  ? 'bg-[#18181f]/95 border-[#F47B20]/40 shadow-md shadow-[#F47B20]/5 ring-1 ring-[#F47B20]/20'
                  : 'bg-[#18181f]/70 border-white/5 hover:border-white/10 opacity-85'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/5 mt-0.5">
                  {getNotifIcon(notif.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-white">{notif.title}</h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#F47B20] animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[10px] text-zinc-500 font-medium block mt-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-zinc-600" />
                    {notif.time}
                  </span>
                </div>
              </div>

              <span className="text-[10px] text-zinc-500 font-semibold uppercase shrink-0 pt-0.5 hover:text-white transition">
                {notif.read ? 'Mark Unread' : 'Mark Read'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
