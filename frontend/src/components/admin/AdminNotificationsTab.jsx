import React, { useState } from 'react';
import {
  Bell,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Users,
  Store,
  Bike,
  ShieldCheck,
  Megaphone,
  Check,
  RefreshCw,
  X
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminNotificationsTab({
  notifications = [],
  onRefresh,
  onMarkRead,
  onMarkAllRead,
  onBroadcast,
  onNavigateTab
}) {
  const [filter, setFilter] = useState('ALL'); // ALL, UNREAD, IMPORTANT, BROADCAST
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Broadcast Form
  const [targetAudience, setTargetAudience] = useState('ALL');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [sending, setSending] = useState(false);

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.read;
    if (filter === 'IMPORTANT') return n.priority === 'IMPORTANT' || n.priority === 'URGENT';
    if (filter === 'BROADCAST') return n.category === 'BROADCAST';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAll = async () => {
    try {
      if (onMarkAllRead) {
        await onMarkAllRead();
      } else {
        await api.put('/admin/notifications/mark-all-read');
        if (onRefresh) onRefresh();
      }
      setFeedback('All notifications marked as read.');
      setTimeout(() => setFeedback(''), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkSingle = async (id) => {
    try {
      if (onMarkRead) {
        await onMarkRead(id);
      } else {
        await api.put(`/admin/notifications/${id}/read`);
        if (onRefresh) onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSending(true);
    try {
      const payload = {
        title: title.trim(),
        message: message.trim(),
        audience: targetAudience,
        priority
      };

      if (onBroadcast) {
        await onBroadcast(payload);
      } else {
        await api.post('/admin/notifications/broadcast', payload);
        if (onRefresh) onRefresh();
      }

      setFeedback(`Broadcast notice "${title}" sent to ${targetAudience} users.`);
      setShowBroadcastModal(false);
      setTitle('');
      setMessage('');
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      console.error(e);
      setFeedback('Failed to send broadcast.');
    } finally {
      setSending(false);
    }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'RESTAURANT':
        return <Store className="w-4 h-4 text-[#D6A34A]" />;
      case 'DELIVERY':
        return <Bike className="w-4 h-4 text-blue-400" />;
      case 'FINANCE':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      default:
        return <Megaphone className="w-4 h-4 text-[#F47B20]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-[#F47B20]/10 text-[#F47B20] border border-[#F47B20]/20">
              <Bell className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">System Notifications & Announcements</h2>
              <p className="text-xs text-white/50">
                Platform alerts, document review updates, order reminders, and customer broadcast announcements
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAll}
                className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition cursor-pointer"
              >
                Mark All as Read
              </button>
            )}

            <button
              onClick={() => setShowBroadcastModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-[#F47B20] to-[#E06A10] hover:brightness-110 text-white font-bold rounded-xl text-xs transition shadow-md shadow-[#F47B20]/20 cursor-pointer"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Send Announcement</span>
            </button>
          </div>
        </div>

        {/* Quick Summary Chips */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/5 text-xs">
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Total Alerts</span>
            <span className="text-base font-bold text-white tabular-nums">{notifications.length}</span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Unread Alerts</span>
            <span className="text-base font-bold text-[#F47B20] tabular-nums">{unreadCount}</span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Broadcasts Sent</span>
            <span className="text-base font-bold text-emerald-400 tabular-nums">
              {notifications.filter((n) => n.category === 'BROADCAST').length}
            </span>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Filters */}
        <div className="mt-4 flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto text-xs font-medium w-full sm:w-auto">
          {[
            { id: 'ALL', label: `All (${notifications.length})` },
            { id: 'UNREAD', label: `Unread (${unreadCount})` },
            { id: 'IMPORTANT', label: 'Important' },
            { id: 'BROADCAST', label: 'Broadcasts' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                filter === f.id
                  ? 'bg-[#F47B20] text-white font-semibold'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-[#141418] border border-white/10 rounded-2xl text-white/40 text-xs">
            <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
            No notifications found in database. All clear!
          </div>
        ) : (
          filtered.map((n) => {
            const isUnread = !n.read;
            const isImportant = n.priority === 'IMPORTANT' || n.priority === 'URGENT';

            return (
              <div
                key={n.id}
                className={`p-4 sm:p-5 rounded-2xl bg-[#141417] border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg ${
                  isUnread ? 'border-[#F47B20]/40 bg-[#F47B20]/[0.02]' : 'border-white/10'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    {getCategoryIcon(n.category)}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-white tracking-tight">
                        {n.title}
                      </h4>
                      {isImportant && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          Priority
                        </span>
                      )}
                      {n.audience && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/5 text-zinc-400 border border-white/10">
                          To: {n.audience}
                        </span>
                      )}
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-[#F47B20]" />
                      )}
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed">{n.message}</p>
                    <div className="text-[11px] text-zinc-500 font-mono">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {n.category === 'RESTAURANT' && onNavigateTab && (
                    <button
                      onClick={() => onNavigateTab('restaurants')}
                      className="px-2.5 py-1 bg-[#D6A34A]/10 text-[#D6A34A] border border-[#D6A34A]/20 rounded-lg text-xs font-semibold hover:bg-[#D6A34A]/20 transition cursor-pointer"
                    >
                      Check Kitchen
                    </button>
                  )}
                  {n.category === 'DELIVERY' && onNavigateTab && (
                    <button
                      onClick={() => onNavigateTab('delivery')}
                      className="px-2.5 py-1 bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-lg text-xs font-semibold hover:bg-blue-500/20 transition cursor-pointer"
                    >
                      Check Rider
                    </button>
                  )}

                  {isUnread && (
                    <button
                      onClick={() => handleMarkSingle(n.id)}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition cursor-pointer"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Broadcast Announcement Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <form
            onSubmit={handleSendBroadcast}
            className="bg-[#141417] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#F47B20]" />
                <h3 className="text-base font-bold text-white">Send Platform Announcement</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBroadcastModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-white/70 font-semibold mb-1">Target Audience</label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                >
                  <option value="ALL">All Users (Customers, Kitchens & Riders)</option>
                  <option value="CUSTOMERS">Customers Only</option>
                  <option value="RESTAURANTS">Restaurants Only</option>
                  <option value="DELIVERY">Delivery Partners Only</option>
                </select>
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Heavy Rain Alert: Extended Delivery Times"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                />
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Message Content</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Due to waterlogging in Indiranagar & Koramangala, deliveries may take 10-15 mins longer. Thank you for your patience."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                />
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                >
                  <option value="NORMAL">Normal Notice</option>
                  <option value="IMPORTANT">Important Alert</option>
                  <option value="URGENT">Urgent Advisory</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowBroadcastModal(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="px-4 py-2 bg-gradient-to-r from-[#F47B20] to-[#E06A10] hover:brightness-110 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'Sending...' : 'Broadcast Notice'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
