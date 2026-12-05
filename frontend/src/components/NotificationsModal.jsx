import React, { useState } from 'react';
import { X, Bell, Bike, Sparkles, Wallet, CheckCheck, Clock } from 'lucide-react';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Order Status Update',
    message: 'Your rider Ramesh Kumar picked up your food and is heading to your doorstep!',
    time: '2 mins ago',
    type: 'ORDER',
    read: false,
    icon: Bike,
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/60',
  },
  {
    id: 'n2',
    title: 'Kitchen Accepted Order',
    message: 'Empire Restaurant has accepted your order and started cooking fresh!',
    time: '18 mins ago',
    type: 'ORDER',
    read: false,
    icon: Clock,
    color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60',
  },
  {
    id: 'n3',
    title: 'FoodieGo Rewards Added',
    message: '₹150 welcome bonus credited to your FoodieGo wallet. Use it at checkout!',
    time: '1 hour ago',
    type: 'WALLET',
    read: false,
    icon: Wallet,
    color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60',
  },
  {
    id: 'n4',
    title: 'Weekend Biryani Special',
    message: 'Explore authentic handi biryanis from Meghana Foods and iconic military hotels in Bengaluru.',
    time: 'Yesterday',
    type: 'PROMO',
    read: true,
    icon: Sparkles,
    color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/60',
  },
];

const NotificationsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const markSingleAsRead = (id) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50/70 dark:bg-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Notifications</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">{unreadCount} unread alerts</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="p-4 space-y-2.5 max-h-96 overflow-y-auto">
          {notifications.map((n) => {
            const IconComponent = n.icon;
            return (
              <div
                key={n.id}
                onClick={() => markSingleAsRead(n.id)}
                className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                  n.read
                    ? 'border-gray-100 dark:border-white/5 bg-white dark:bg-slate-900 opacity-80'
                    : 'border-brand-200/60 dark:border-brand-900/40 bg-brand-50/30 dark:bg-brand-950/20 shadow-xs'
                }`}
              >
                <div className={`p-2.5 rounded-xl flex-shrink-0 ${n.color}`}>
                  <IconComponent className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white">{n.title}</h4>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500">{n.time}</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                </div>
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-2"></span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default NotificationsModal;
