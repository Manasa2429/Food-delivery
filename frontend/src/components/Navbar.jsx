import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationContext } from '../context/LocationContext';
import LogoutConfirmModal from './LogoutConfirmModal';
import RealisticCartTrolley from './cart/RealisticCartTrolley';
import api from '../api/axios';
import {
  Utensils,
  User,
  LogOut,
  LogIn,
  UserPlus,
  ShoppingBag,
  Heart,
  MapPin,
  ChevronDown,
  Sparkles,
  Package,
  Store,
  Bike,
  ShieldAlert,
  LayoutDashboard,
  Bell,
  Check,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Flame,
  ExternalLink
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const {
    totalItemCount,
    displayedTotalItemCount,
    displayedCartItems,
    cartItems,
    isCartReceiving,
    isCartSparking
  } = useCart();
  const { currentLocation, setIsMapModalOpen } = useLocationContext();
  const navigate = useNavigate();
  const location = useLocation();

  const visibleItemCount = displayedTotalItemCount != null ? displayedTotalItemCount : totalItemCount;
  const visibleCartItems = displayedCartItems != null ? displayedCartItems : cartItems;

  // Cart symbol visibility rules:
  // 1. Never show on application-status page (where waiting/rejected video plays)
  const isApplicationStatusPage = location.pathname === '/application-status';

  // 2. Partner / Admin management paths (dashboards & back-office views)
  // Note: /restaurant/... is partner management, whereas /restaurants and /restaurants/:id are customer shopping pages
  const isPartnerOrAdminPath =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/restaurant/') ||
    location.pathname === '/restaurant' ||
    location.pathname.startsWith('/partner') ||
    location.pathname.startsWith('/delivery') ||
    location.pathname.startsWith('/rider');

  // 3. Partner / Admin user roles (Admin, Restaurant Member, Delivery Partner)
  const isPartnerOrAdminUser = Boolean(
    user &&
    (user.role === 'ROLE_ADMIN' ||
      user.role === 'ADMIN' ||
      user.role === 'ROLE_RESTAURANT' ||
      user.role === 'ROLE_DELIVERY')
  );

  // 4. Final visibility condition:
  // - NEVER show the cart option to an admin, delivery partner, or restaurant member (even on the landing page)
  // - Hide on /application-status
  // - Hide on partner/admin management paths
  // - Show ONLY to guests and registered customers on shopping pages and the landing page
  const showCart =
    !isApplicationStatusPage &&
    !isPartnerOrAdminPath &&
    !isPartnerOrAdminUser;

  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Notifications State & Popover
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('ALL');
  const [activeOrders, setActiveOrders] = useState([]);
  const notifDropdownRef = useRef(null);

  const dropdownRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  const fetchActiveCustomerOrders = async () => {
    if (!user || isPartnerOrAdminUser) {
      setActiveOrders([]);
      return;
    }
    try {
      const res = await api.get('/orders/my-orders');
      const list = Array.isArray(res.data) ? res.data : [];
      const current = list.filter(
        (o) => o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED'
      );
      setActiveOrders(current);
    } catch (err) {
      console.error('Failed to fetch active orders:', err);
    }
  };

  // Fetch real-time notifications for the logged-in user
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      setNotifLoading(true);
      let res = null;
      if (user.role === 'ROLE_RESTAURANT') {
        const myRestRes = await api.get('/partner/restaurants/my-restaurant');
        if (myRestRes.data?.id) {
          res = await api.get(`/partner/restaurants/${myRestRes.data.id}/notifications`);
        }
      } else if (user.role === 'ROLE_ADMIN' || user.role === 'ADMIN') {
        res = await api.get('/admin/notifications');
      } else if (user.role === 'ROLE_DELIVERY') {
        res = await api.get('/delivery/notifications');
      } else if (user.role === 'ROLE_CUSTOMER') {
        res = await api.get('/orders/my-notifications');
      }
      if (res && res.data) {
        setNotifications(Array.isArray(res.data) ? res.data : []);
      }
    } catch (err) {
      console.error('Failed to fetch navbar notifications:', err);
    } finally {
      setNotifLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchActiveCustomerOrders();
      const poll = setInterval(() => {
        fetchNotifications();
        fetchActiveCustomerOrders();
      }, 10000);
      return () => clearInterval(poll);
    } else {
      setNotifications([]);
      setActiveOrders([]);
    }
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifs = notifications.filter((n) => {
    if (notifFilter === 'ALL') return true;
    if (notifFilter === 'UNREAD') return !n.read;
    if (notifFilter === 'ORDERS') return n.id?.includes('order') || n.title?.toLowerCase().includes('order');
    if (notifFilter === 'REVIEWS') return n.id?.includes('review') || n.title?.toLowerCase().includes('review');
    return true;
  });

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleToggleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'ALERT':
        return <Flame className="w-3.5 h-3.5 text-[#F47B20]" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case 'WARNING':
        return <AlertCircle className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-blue-400" />;
    }
  };

  // Scroll detection for navbar background blur
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click outside listener to dismiss dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Safe hover handlers to prevent dropdown from disappearing when moving cursor into it
  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setDropdownOpen(true);
    fetchActiveCustomerOrders();
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(false);
    }, 220); // 220ms grace period ensures a smooth bridge
  };

  const handleHomeClick = (e) => {
    e?.preventDefault();
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 50);
    }
  };

  const scrollToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLoginClick = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        ctx.resume().catch(() => {});
      }
    } catch (e) {}
  };

  const handleNavigateDashboard = (tab) => {
    setDropdownOpen(false);
    navigate(`/profile?tab=${tab}`);
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      logout();
      setShowLogoutModal(false);
      setDropdownOpen(false);
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0B0B0B]/95 backdrop-blur-xl border-b border-[#D6A34A]/20 shadow-xl shadow-black/60'
            : 'bg-gradient-to-b from-black/85 via-black/40 to-transparent border-b border-white/5 backdrop-blur-[3px]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Left: Brand Logo & Delivery Location Pin */}
          <div className="flex items-center gap-3">
            <Link to="/" onClick={handleHomeClick} className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#F47B20] via-[#ea580c] to-[#D6A34A] flex items-center justify-center text-white shadow-lg shadow-[#F47B20]/30 group-hover:scale-105 transition-transform">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-[#F7EFE2] to-[#D6A34A] bg-clip-text text-transparent">
                  FoodWala
                </span>
                <span className="block text-[8px] uppercase tracking-widest text-[#D6A34A] -mt-1 font-bold">
                  Cinematic Dining
                </span>
              </div>
            </Link>

            {/* Location Symbol Only */}
            <button
              type="button"
              onClick={() => setIsMapModalOpen(true)}
              className="p-2.5 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-gray-200 transition shadow-xs flex items-center justify-center group cursor-pointer"
              title={`Delivery Location: ${currentLocation?.street || currentLocation?.city || 'Bengaluru'}`}
              aria-label="Change Delivery Location"
            >
              <MapPin className="w-4 h-4 text-[#F47B20] group-hover:scale-110 transition-transform" />
            </button>
          </div>

          {/* Center: Main Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-widest font-bold">
            <button
              type="button"
              onClick={handleHomeClick}
              className={`transition-colors uppercase tracking-widest font-bold text-xs cursor-pointer ${
                location.pathname === '/' ? 'text-[#D6A34A]' : 'text-zinc-300 hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('best-food-options-section')}
              className="text-zinc-300 hover:text-[#D6A34A] transition-colors uppercase tracking-widest font-bold text-xs cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('restaurants-section')}
              className="text-zinc-300 hover:text-[#D6A34A] transition-colors uppercase tracking-widest font-bold text-xs cursor-pointer"
            >
              Restaurants
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about-section')}
              className="text-zinc-300 hover:text-[#D6A34A] transition-colors uppercase tracking-widest font-bold text-xs cursor-pointer"
            >
              About Us
            </button>
          </nav>

          {/* Right Action Icons: Strictly [Cart Icon] then [Profile Icon with Dropdown] */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 1. Realistic Supermarket Trolley Cart Icon with Animated Basket & Sparks */}
            {showCart && (
              <Link
                to="/cart"
                id="navbar-cart-icon"
                aria-label="View Shopping Cart"
                className="relative p-2 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-white transition shadow-sm group cursor-pointer flex items-center justify-center overflow-visible"
                title={`Shopping Cart (${visibleItemCount} items)`}
              >
                <RealisticCartTrolley
                  cartItems={visibleCartItems}
                  isReceiving={isCartReceiving}
                  isSparking={isCartSparking}
                />

                {/* Cart Count Badge - Synchronized strictly to arrival in basket */}
                <motion.span
                  key={visibleItemCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: [1, 1.4, 1], opacity: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className={`absolute -top-1 -right-1 px-1.5 py-0.2 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] tabular-nums font-black leading-none rounded-full shadow-md shadow-[#F47B20]/40 ring-2 ring-[#0B0B0B] ${
                    visibleItemCount > 0
                      ? 'text-white bg-gradient-to-r from-[#F47B20] to-[#ea580c]'
                      : 'text-zinc-400 bg-zinc-800/90 border border-white/10'
                  }`}
                >
                  {visibleItemCount}
                </motion.span>
              </Link>
            )}

            {/* 1.5 Notification Bell Icon & Sleek Dropdown (When Logged In) */}
            {user && (
              <div ref={notifDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifDropdownOpen((prev) => !prev);
                    if (!notifDropdownOpen) {
                      setDropdownOpen(false);
                      fetchNotifications();
                    }
                  }}
                  className={`relative p-2 rounded-2xl border transition shadow-sm cursor-pointer flex items-center justify-center ${
                    notifDropdownOpen
                      ? 'border-[#F47B20] bg-[#161618] ring-1 ring-[#F47B20]/50 text-white'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                  aria-expanded={notifDropdownOpen}
                  aria-haspopup="true"
                  title="Notifications & Announcements"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 px-1.5 py-0.2 min-w-[17px] h-[17px] flex items-center justify-center text-[10px] tabular-nums font-black leading-none rounded-full bg-gradient-to-r from-[#F47B20] to-[#ea580c] text-white shadow-md shadow-[#F47B20]/40 ring-2 ring-[#0B0B0B]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown Popover */}
                <AnimatePresence>
                  {notifDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-[#141417]/95 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9),0_0_30px_rgba(244,123,32,0.12)] p-3 text-white z-50 overflow-hidden"
                    >
                      {/* Top Header */}
                      <div className="flex items-center justify-between pb-2.5 border-b border-white/10 px-1">
                        <div>
                          <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                            <Bell className="w-3.5 h-3.5 text-[#F47B20]" />
                            <span>Notifications & Announcements</span>
                          </h4>
                          <p className="text-[10px] text-zinc-400 mt-0.5">
                            Stay updated with orders, reviews, and platform alerts
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={handleMarkAllRead}
                              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer"
                              title="Mark all as read"
                            >
                              <Check className="w-3 h-3" />
                              <span>Read All</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={fetchNotifications}
                            className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer"
                            title="Refresh"
                          >
                            <RefreshCw className={`w-3 h-3 ${notifLoading ? 'animate-spin' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Filter Tabs */}
                      <div className="flex items-center gap-1 pt-2 pb-1.5 px-0.5 overflow-x-auto">
                        {[
                          { id: 'ALL', label: 'All', count: notifications.length },
                          { id: 'UNREAD', label: 'Unread', count: unreadCount, highlight: unreadCount > 0 },
                          { id: 'ORDERS', label: 'Orders' },
                          { id: 'REVIEWS', label: 'Reviews' }
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setNotifFilter(tab.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer flex items-center gap-1 shrink-0 ${
                              notifFilter === tab.id
                                ? 'bg-[#F47B20]/20 text-[#F47B20] border border-[#F47B20]/40'
                                : tab.highlight
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                                : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {tab.count !== undefined && (
                              <span className="px-1 rounded-full text-[9px] font-bold bg-white/10 text-zinc-300">
                                {tab.count}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>

                      {/* Notifications List */}
                      <div className="max-h-72 overflow-y-auto space-y-2 pt-1.5 pr-0.5 custom-scrollbar">
                        {notifLoading ? (
                          <div className="py-8 text-center text-zinc-500 text-xs flex flex-col items-center gap-1.5">
                            <div className="w-5 h-5 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
                            <span>Loading alerts...</span>
                          </div>
                        ) : filteredNotifs.length === 0 ? (
                          <div className="py-8 px-4 text-center space-y-1.5 bg-white/[0.02] rounded-2xl border border-white/5">
                            <Bell className="w-7 h-7 text-zinc-600 mx-auto" />
                            <p className="text-xs font-semibold text-zinc-300">No notifications</p>
                            <p className="text-[11px] text-zinc-500">
                              You are all caught up! Order alerts and messages will appear here.
                            </p>
                          </div>
                        ) : (
                          filteredNotifs.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => handleToggleRead(notif.id)}
                              className={`p-2.5 rounded-2xl border transition cursor-pointer flex items-start justify-between gap-2.5 ${
                                !notif.read
                                  ? 'bg-white/10 border-[#F47B20]/40 shadow-sm shadow-[#F47B20]/5 ring-1 ring-[#F47B20]/20'
                                  : 'bg-white/5 border-white/5 hover:border-white/10 opacity-85'
                              }`}
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/5 mt-0.5">
                                  {getNotifIcon(notif.type)}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <h5 className="text-xs font-bold text-white truncate">{notif.title}</h5>
                                    {!notif.read && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#F47B20] animate-pulse shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-[11px] text-zinc-300 mt-0.5 leading-snug line-clamp-2">
                                    {notif.message}
                                  </p>
                                  <span className="text-[10px] text-zinc-500 font-medium block mt-1 flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5 text-zinc-600" />
                                    {notif.time}
                                  </span>
                                </div>
                              </div>
                              <span className="text-[9px] text-zinc-500 font-semibold uppercase shrink-0 pt-0.5 hover:text-white transition">
                                {notif.read ? 'Unread' : 'Read'}
                              </span>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Footer Full View Link */}
                      {user.role === 'ROLE_RESTAURANT' && (
                        <div className="pt-2 mt-2 border-t border-white/10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setNotifDropdownOpen(false);
                              navigate('/restaurant/dashboard?tab=notifications');
                            }}
                            className="w-full py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#F47B20] hover:text-white text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>Open Full Notifications Section</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* 2. Profile Icon with Elegant Cinematic Dropdown (When Logged In) */}
            {user ? (
              <div
                ref={dropdownRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className="relative"
              >
                {/* Profile Trigger Button: Just the clean T icon with no outer border or arrows */}
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="cursor-pointer focus:outline-none p-0 border-0 bg-transparent flex items-center justify-center rounded-xl transition group"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="true"
                  title={`${user.name || 'Member'} - Account Menu`}
                >
                  {/* Just the T Avatar Icon */}
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#F47B20] to-[#D6A34A] flex items-center justify-center text-black font-black text-xs shadow-md group-hover:scale-105 active:scale-95 transition-transform">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'T'}
                  </div>
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                      className="absolute right-0 mt-2 w-64 rounded-3xl bg-[#141417]/95 backdrop-blur-2xl border border-[#D6A34A]/30 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9),0_0_30px_rgba(214,163,74,0.12)] p-2 text-white z-50 overflow-hidden"
                    >
                      {/* Top User Summary Header */}
                      <div className="px-4 py-3 border-b border-white/10 mb-1">
                        <div className="flex items-center gap-2.5 mb-1">
                          <span className="text-xs font-bold text-white truncate">
                            {user.name || 'Gourmet Member'}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {user.email}
                        </p>
                      </div>

                      {/* Role-Specific Dropdown Items */}
                      {user.role === 'ROLE_ADMIN' || user.role === 'ADMIN' ? (
                        /* Admin User: ONLY Admin Dashboard + Sign Out */
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              navigate('/admin/dashboard');
                            }}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#F47B20] hover:text-white hover:bg-gradient-to-r hover:from-[#F47B20]/20 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-[#F47B20]/20 group-hover:bg-[#F47B20]/30 flex items-center justify-center transition">
                              <LayoutDashboard className="w-3.5 h-3.5 text-[#F47B20]" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">Admin Dashboard</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Platform control & governance</span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              navigate('/admin/dashboard?tab=profile');
                            }}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-zinc-200 hover:text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-white/5 group-hover:bg-emerald-500/20 flex items-center justify-center transition">
                              <User className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-400" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">My Profile</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Governance credentials & details</span>
                            </div>
                          </button>
                        </>
                      ) : user.role === 'ROLE_RESTAURANT' ? (
                        /* Restaurant Partner: ONLY Restaurant Dashboard + Sign Out */
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              navigate('/restaurant/dashboard');
                            }}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#D6A34A] hover:text-white hover:bg-gradient-to-r hover:from-[#D6A34A]/20 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-[#D6A34A]/20 group-hover:bg-[#D6A34A]/30 flex items-center justify-center transition">
                              <Store className="w-3.5 h-3.5 text-[#D6A34A]" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">Restaurant Dashboard</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Manage orders, menu & earnings</span>
                            </div>
                          </button>
                        </>
                      ) : user.role === 'ROLE_DELIVERY' ? (
                        /* Delivery Partner: ONLY Delivery Partner Dashboard + Sign Out */
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              navigate('/delivery/dashboard');
                            }}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-emerald-300 hover:text-white hover:bg-gradient-to-r hover:from-emerald-500/20 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-emerald-500/20 group-hover:bg-emerald-500/30 flex items-center justify-center transition">
                              <Bike className="w-3.5 h-3.5 text-emerald-400" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">Delivery Dashboard</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Live trips, GPS radar & earnings</span>
                            </div>
                          </button>
                        </>
                      ) : (
                        /* Regular Customer: My Profile, My Favourites, Order History */
                        <>
                          {/* Dropdown Item 1: My Profile */}
                          <button
                            type="button"
                            onClick={() => handleNavigateDashboard('profile')}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-zinc-200 hover:text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-white/5 group-hover:bg-[#D6A34A]/20 group-hover:text-[#D6A34A] flex items-center justify-center transition">
                              <User className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#D6A34A]" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">My Profile</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Personal details & addresses</span>
                            </div>
                          </button>

                          {/* Dropdown Item 2: My Favourites (Wishlist) */}
                          <button
                            type="button"
                            onClick={() => handleNavigateDashboard('favourites')}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-zinc-200 hover:text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-white/5 group-hover:bg-red-500/20 group-hover:text-red-400 flex items-center justify-center transition">
                              <Heart className="w-3.5 h-3.5 text-zinc-400 group-hover:text-red-400" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">My Favourites</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Bookmarked dishes & kitchens</span>
                            </div>
                          </button>

                          {/* Dropdown Item 3: Current Orders */}
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              if (activeOrders.length > 0 && activeOrders[0].id) {
                                navigate(`/orders/${activeOrders[0].id}`);
                              } else {
                                handleNavigateDashboard('orders');
                              }
                            }}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-zinc-200 hover:text-white hover:bg-gradient-to-r hover:from-emerald-500/15 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-white/5 group-hover:bg-emerald-500/20 group-hover:text-emerald-400 flex items-center justify-center transition">
                              <Bike className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="block font-medium">Current Orders</span>
                                {activeOrders.length > 0 && (
                                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F47B20] text-white">
                                    {activeOrders.length}
                                  </span>
                                )}
                              </div>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400 truncate">
                                {activeOrders.length > 0
                                  ? `Live tracking • ${activeOrders[0].restaurantName || 'Active order'}`
                                  : 'No active orders right now'}
                              </span>
                            </div>
                          </button>

                          {/* Dropdown Item 4: Order History */}
                          <button
                            type="button"
                            onClick={() => handleNavigateDashboard('orders')}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-zinc-200 hover:text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-transparent transition group cursor-pointer text-left"
                          >
                            <div className="w-7 h-7 rounded-xl bg-white/5 group-hover:bg-[#F47B20]/20 group-hover:text-[#F47B20] flex items-center justify-center transition">
                              <Package className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#F47B20]" />
                            </div>
                            <div className="flex-1">
                              <span className="block font-medium">Order History</span>
                              <span className="block text-[10px] text-zinc-500 group-hover:text-zinc-400">Track & reorder previous meals</span>
                            </div>
                          </button>
                        </>
                      )}

                      {/* Divider */}
                      <div className="my-1 border-t border-white/10" />

                      {/* Dropdown Item 4: Logout */}
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          setShowLogoutModal(true);
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition group cursor-pointer text-left"
                      >
                        <div className="w-7 h-7 rounded-xl bg-red-500/10 group-hover:bg-red-500/20 flex items-center justify-center transition">
                          <LogOut className="w-3.5 h-3.5 text-red-400" />
                        </div>
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* When Logged Out: Clean Login & Sign Up */
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/login"
                  onClick={handleLoginClick}
                  className="flex items-center gap-1 px-3 py-2 text-xs font-bold text-gray-300 hover:text-[#D6A34A] rounded-2xl transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  onClick={handleLoginClick}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-95 rounded-2xl shadow-md transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        loading={loggingOut}
      />
    </>
  );
};

export default Navbar;
