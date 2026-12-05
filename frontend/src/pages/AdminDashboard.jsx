import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LogoutConfirmModal from '../components/LogoutConfirmModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';

// Admin Tab Components
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminCustomersTab from '../components/admin/AdminCustomersTab';
import AdminRestaurantsTab from '../components/admin/AdminRestaurantsTab';
import AdminDeliveryPartnersTab from '../components/admin/AdminDeliveryPartnersTab';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';
import AdminFinanceTab from '../components/admin/AdminFinanceTab';
import AdminCouponsTab from '../components/admin/AdminCouponsTab';
import AdminReviewsTab from '../components/admin/AdminReviewsTab';
import AdminAnalyticsTab from '../components/admin/AdminAnalyticsTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';
import AdminNotificationsTab from '../components/admin/AdminNotificationsTab';
import AdminActivityTab from '../components/admin/AdminActivityTab';
import AdminPlatformTab from '../components/admin/AdminPlatformTab';
import AdminProfileTab from '../components/admin/AdminProfileTab';

import {
  ShieldAlert,
  ShieldCheck,
  LayoutDashboard,
  Users,
  Store,
  Bike,
  ShoppingBag,
  DollarSign,
  Layers,
  LogOut,
  ChevronRight,
  User,
  Power,
  RefreshCw,
  Phone,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertCircle,
  LogIn,
  Sliders,
  X,
  Lock,
  Tag,
  Star,
  FileBarChart,
  Bell,
  Clock
} from 'lucide-react';

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, logout, updateUser } = useAuth();

  // Active tab query param
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [orders, setOrders] = useState([]);
  const [finance, setFinance] = useState({});
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [platformSettings, setPlatformSettings] = useState({});
  const [supportTickets, setSupportTickets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Quick Demo Admin Login state for unauthenticated users
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Stats
      try {
        const resStats = await api.get('/admin/stats');
        setStats(resStats.data);
      } catch (e) {
        setStats({
          totalCustomers: 0,
          totalRestaurants: 0,
          totalDeliveryPartners: 0,
          totalOrders: 0,
          totalRevenue: 0.0,
          activeOrders: 0,
          cancelledOrders: 0,
          platformCommission: 0.0,
          avgOrderValue: 0.0,
          pendingRestaurantApprovals: 0,
          pendingPartnerApprovals: 0,
          openSupportTickets: 0,
          systemHealth: 'ALL_SYSTEMS_OPERATIONAL'
        });
      }

      // 2. Customers
      try {
        const resCust = await api.get('/admin/customers');
        setCustomers(resCust.data || []);
      } catch (e) {
        setCustomers([]);
      }

      // 3. Restaurants
      try {
        const resRest = await api.get('/admin/restaurants');
        setRestaurants(resRest.data || []);
      } catch (e) {
        setRestaurants([]);
      }

      // 4. Delivery Partners
      try {
        const resDp = await api.get('/admin/delivery-partners');
        setDeliveryPartners(resDp.data || []);
      } catch (e) {
        setDeliveryPartners([]);
      }

      // 5. Orders
      try {
        const resOrd = await api.get('/admin/orders');
        setOrders(resOrd.data || []);
      } catch (e) {
        setOrders([]);
      }

      // 6. Finance
      try {
        const resFin = await api.get('/admin/finance/overview');
        setFinance(resFin.data || {});
      } catch (e) {
        setFinance({
          totalGmv: 0.0,
          netCommissionEarned: 0.0,
          totalDeliveryFeesCollected: 0.0,
          successfulPaymentsCount: 0,
          failedPaymentsCount: 0,
          refundedAmount: 0.0,
          pendingRestaurantPayouts: 0.0,
          pendingDeliveryPayouts: 0.0,
          recentTransactions: []
        });
      }

      // 7. Platform Settings & Support Tickets
      try {
        const resSet = await api.get('/admin/platform/settings');
        setPlatformSettings(resSet.data || {});
      } catch (e) {
        setPlatformSettings({});
      }

      try {
        const resTkt = await api.get('/admin/support/tickets');
        setSupportTickets(resTkt.data || []);
      } catch (e) {
        setSupportTickets([]);
      }

      // 8. Coupons
      try {
        const resCpn = await api.get('/admin/coupons');
        setCoupons(resCpn.data || []);
      } catch (e) {
        setCoupons([]);
      }

      // Purge any legacy seeded mock reviews from MongoDB Atlas once
      try {
        await api.delete('/admin/reviews/purge-mock-reviews');
      } catch (e) {}

      // 9. Reviews
      try {
        const resRev = await api.get('/admin/reviews');
        setReviews(resRev.data || []);
      } catch (e) {
        setReviews([]);
      }

      // 10. Notifications
      try {
        const resNotif = await api.get('/admin/notifications');
        setNotifications(resNotif.data || []);
      } catch (e) {
        setNotifications([]);
      }

      // 11. Activity Logs
      try {
        const resAct = await api.get('/admin/activity-logs');
        setActivityLogs(resAct.data || []);
      } catch (e) {
        setActivityLogs([]);
      }
    } catch (err) {
      console.error('Failed to load admin data', err);
      setErrorMsg('Failed to load live platform data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    const interval = setInterval(() => {
      api.get('/admin/orders').then((res) => setOrders(res.data || [])).catch(() => {});
      api.get('/admin/notifications').then((res) => setNotifications(res.data || [])).catch(() => {});
      api.get('/admin/stats').then((res) => setStats(res.data)).catch(() => {});
    }, 6000);
    return () => clearInterval(interval);
  }, [user]);

  // Handle Quick Admin Login
  const handleQuickLogin = async (e) => {
    if (e) e.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      await login(authEmail, authPassword);
      await fetchAdminData();
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } catch (e) {
      navigate('/login');
    } finally {
      setLoggingOut(false);
      setShowLogoutModal(false);
    }
  };

  // State handlers for instant UI updates
  const handleToggleCustomerStatus = (id) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : c
      )
    );
  };

  const handleApproveRestaurant = async (id, status, feedback = '') => {
    try {
      await api.put(`/admin/restaurants/${id}/approval`, { status, feedback });
      setRestaurants((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                approvalStatus: status,
                verificationStatus: status === 'APPROVED' ? 'VERIFIED' : status,
                adminFeedback: feedback,
                isOpen: status === 'APPROVED'
              }
            : r
        )
      );
      try {
        const resStats = await api.get('/admin/stats');
        setStats(resStats.data);
      } catch (e) {}
    } catch (err) {
      console.error('Failed to update restaurant approval:', err);
    }
  };

  const handleToggleRestaurantStatus = async (id) => {
    try {
      await api.put(`/admin/restaurants/${id}/status`);
      setRestaurants((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isOpen: !r.isOpen } : r))
      );
    } catch (err) {
      setRestaurants((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isOpen: !r.isOpen } : r))
      );
    }
  };

  const handleVerifyPartner = (id, status, feedback = '') => {
    setDeliveryPartners((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              documentStatus: status,
              adminFeedback: feedback,
              isActive: status === 'VERIFIED' || status === 'APPROVED'
            }
          : p
      )
    );
    try {
      api.get('/admin/stats').then((res) => setStats(res.data)).catch(() => {});
    } catch (e) {}
  };

  const handleTogglePartnerStatus = (id) => {
    setDeliveryPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const handleCancelOrder = (id, reason) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, orderStatus: 'CANCELLED', cancellationReason: reason }
          : o
      )
    );
  };

  const handleRefundOrder = (id) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, paymentStatus: 'REFUNDED' } : o
      )
    );
  };

  const handleConfirmCash = async (id) => {
    try {
      await api.put(`/admin/orders/${id}/confirm-cash`);
    } catch (e) {
      console.warn('API error confirming cash:', e);
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, paymentStatus: 'COMPLETED' } : o
      )
    );
    try {
      api.get('/admin/stats').then(res => setStats(res.data)).catch(() => {});
    } catch (e) {}
  };

  const handleAssignPartner = async (orderId, partnerId, partnerName) => {
    const res = await api.put(`/admin/orders/${orderId}/assign-partner`, { partnerId, partnerName });
    const updatedOrder = res.data;
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId && updatedOrder ? updatedOrder : o))
    );
    // Refresh partners & stats so previous partner dutyStatus updates immediately
    api.get('/admin/delivery-partners').then((dpRes) => setDeliveryPartners(dpRes.data || [])).catch(() => {});
    api.get('/admin/stats').then((sRes) => setStats(sRes.data)).catch(() => {});
    return updatedOrder;
  };

  const handleResolveTicket = (id, note) => {
    setSupportTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'RESOLVED', resolutionNote: note } : t))
    );
  };

  // Coupons Handlers
  const handleAddCoupon = async (newCoupon) => {
    try {
      const res = await api.post('/admin/coupons', newCoupon);
      setCoupons((prev) => [res.data || newCoupon, ...prev.filter(c => c.code !== newCoupon.code)]);
    } catch (e) {
      setCoupons((prev) => [newCoupon, ...prev.filter(c => c.code !== newCoupon.code)]);
    }
  };

  const handleToggleCoupon = async (code) => {
    try {
      await api.put(`/admin/coupons/${code}/toggle`);
    } catch (e) {}
    setCoupons((prev) =>
      prev.map((c) =>
        c.code === code ? { ...c, status: c.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' } : c
      )
    );
  };

  const handleDeleteCoupon = async (code) => {
    try {
      await api.delete(`/admin/coupons/${code}`);
    } catch (e) {}
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  // Reviews Handlers
  const handleToggleReviewReport = async (id) => {
    try {
      await api.put(`/admin/reviews/${id}/report`);
    } catch (e) {}
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, reported: !r.reported } : r))
    );
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.delete(`/admin/reviews/${id}`);
    } catch (e) {}
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  // Notification Handlers
  const handleMarkNotifRead = async (id) => {
    try {
      await api.put(`/admin/notifications/${id}/read`);
    } catch (e) {}
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotifsRead = async () => {
    try {
      await api.put('/admin/notifications/mark-all-read');
    } catch (e) {}
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleBroadcastAnnouncement = async (payload) => {
    try {
      const res = await api.post('/admin/notifications/broadcast', payload);
      setNotifications((prev) => [res.data, ...prev]);
    } catch (e) {}
  };

  // Navigation Items
  const navTabs = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, badge: null },
    { id: 'customers', label: 'Customers', icon: Users, badge: customers.length },
    { id: 'restaurants', label: 'Restaurants & Approvals', icon: Store, badge: stats?.pendingRestaurantApprovals || null },
    { id: 'delivery', label: 'Delivery Partners', icon: Bike, badge: stats?.pendingPartnerApprovals || null },
    { id: 'orders', label: 'Order Management', icon: ShoppingBag, badge: stats?.activeOrders || null },
    { id: 'finance', label: 'Payments & Earnings', icon: DollarSign, badge: null },
    { id: 'coupons', label: 'Coupons & Offers', icon: Tag, badge: coupons.filter(c => c.status === 'ACTIVE').length || null },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star, badge: reviews.filter(r => r.reported).length || null },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notifications.filter(n => !n.read).length || null },
    { id: 'analytics', label: 'Analytics & Reports', icon: FileBarChart, badge: null },
    { id: 'activity', label: 'Activity Log', icon: Clock, badge: null },
    { id: 'settings', label: 'Platform Settings', icon: Sliders, badge: null },
    { id: 'platform', label: 'Help & Complaints', icon: ShieldCheck, badge: stats?.openSupportTickets || null }
  ];

  // If user is not authenticated or not ROLE_ADMIN, render Admin Portal Gateway
  const isAdmin = user && (user.role === 'ROLE_ADMIN' || user.role === 'ADMIN');
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex items-center justify-center p-4 relative overflow-hidden font-sans pt-24 sm:pt-28 pb-16">
        <CinematicSpotlight />

        <div className="relative z-10 w-full max-w-md bg-[#141417] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F47B20]/20 to-[#D6A34A]/20 border border-[#F47B20]/40 flex items-center justify-center text-[#F47B20] mx-auto mb-4 shadow-lg shadow-[#F47B20]/10">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">FoodWala Admin Portal</h1>
            <p className="text-xs text-white/50 mt-1">
              Sign in with your administrator account to continue
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleQuickLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Admin Email</label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
                className="w-full py-2.5 px-3.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Password</label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
                className="w-full py-2.5 px-3.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/50"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 bg-gradient-to-r from-[#F47B20] to-[#E06A10] hover:from-[#F47B20]/90 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition-all shadow-lg shadow-[#F47B20]/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {authSubmitting ? 'Signing in...' : 'Sign In as Administrator'}
            </button>
          </form>

          {/* First User Info */}
          <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs">
            <p className="text-[11px] text-white/50 mb-2">
              Note: The very first user to register on FoodWala automatically becomes the Administrator (<span className="text-[#F47B20] font-semibold">ROLE_ADMIN</span>).
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-xs text-[#F47B20] hover:text-[#F47B20]/80 font-bold hover:underline"
            >
              <span>Create account</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CinematicSpotlight
      className="h-screen max-h-screen overflow-hidden bg-[#0B0B0B] text-white pt-20 sm:pt-24 pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white font-sans relative flex flex-col"
      contentClassName="h-full flex flex-col min-h-0"
    >
      {/* Background ambient lighting */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#F47B20]/5 rounded-full blur-[180px] pointer-events-none -z-10" />

      {/* Main Container: Profile Card Style Frame */}
      <div className="max-w-7xl w-full mx-auto flex-1 min-h-0 relative z-10 flex flex-col">
        <div className="bg-[#141418] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col lg:flex-row h-full min-h-0">
          {/* =========================================================================
              LEFT PANEL: Account Navigation & Identity (Profile-style card layout)
              ========================================================================= */}
          <aside className="w-full lg:w-72 bg-[#17171d]/90 border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 flex flex-col justify-between shrink-0 h-auto lg:h-full min-h-0">
            <div className="flex flex-col min-h-0 flex-1">
              {/* User Account Identity Header */}
              <div
                onClick={() => setActiveTab('profile')}
                title="View & Edit Admin Profile"
                className="flex items-center lg:flex-col lg:text-center gap-3.5 pb-4 border-b border-white/10 cursor-pointer group hover:bg-white/[0.03] p-2 rounded-2xl transition shrink-0"
              >
                <div className="relative">
                  <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full p-0.5 bg-gradient-to-br from-[#F47B20] to-[#D6A34A] shadow-md shadow-[#F47B20]/20 shrink-0 mx-auto group-hover:scale-105 transition-transform">
                    {user?.profileImageUrl ? (
                      <img
                        src={user.profileImageUrl}
                        alt={user?.name || 'Admin'}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#1A1A1F] rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl">
                        {user?.name ? user.name.trim()[0].toUpperCase() : 'A'}
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight truncate max-w-[200px] lg:mx-auto group-hover:text-[#F47B20] transition-colors">
                    {user?.name || 'Administrator'}
                  </h3>
                  <p className="text-xs text-zinc-400 truncate max-w-[200px] mt-0.5 lg:mx-auto">
                    {user?.email || 'admin@foodwala.com'}
                  </p>
                  <div className="mt-2 hidden lg:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-[#D6A34A] font-semibold tracking-wider uppercase">
                    <ShieldCheck className="w-3 h-3 text-[#F47B20]" />
                    <span>Super Administrator</span>
                  </div>
                </div>
              </div>

              {/* Navigation Items (Scrollable vertically in sidebar on desktop with custom scrollbar) */}
              <nav className="pt-3 flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto lg:flex-1 min-h-0 custom-scrollbar pr-0 lg:pr-1">
                {navTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer shrink-0 lg:shrink ${
                        isActive
                          ? 'bg-[#F47B20]/15 text-white font-bold'
                          : 'text-zinc-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {/* Active Left Vertical Accent Indicator Bar */}
                      {isActive && (
                        <motion.div
                          layoutId="activeAdminNavIndicator"
                          className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#F47B20] rounded-r-md hidden lg:block"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}

                      <div className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 transition-colors ${
                            isActive ? 'text-[#F47B20]' : 'text-zinc-400'
                          }`}
                        />
                        <span>{tab.label}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {tab.badge !== null && tab.badge !== undefined && tab.badge > 0 ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums font-bold ${
                              isActive
                                ? 'bg-[#F47B20]/30 text-white'
                                : 'bg-white/10 text-zinc-300'
                            }`}
                          >
                            {tab.badge}
                          </span>
                        ) : null}
                        <ChevronRight
                          className={`w-3.5 h-3.5 hidden lg:block transition-transform duration-200 ${
                            isActive ? 'text-[#F47B20] translate-x-0.5' : 'text-zinc-600'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}

                {/* Hubs & Profile Section */}
                <div className="pt-3 border-t border-white/10 space-y-1">
                  {/* 8. Restaurant Hub */}
                  <button
                    type="button"
                    onClick={() => navigate('/restaurant/dashboard')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <Store className="w-4 h-4 text-[#D6A34A] group-hover:scale-110 transition-transform" />
                      <span>Restaurant Hub</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 hidden lg:block text-zinc-600 group-hover:text-white transition-colors" />
                  </button>

                  {/* 9. Delivery Partner Hub */}
                  <button
                    type="button"
                    onClick={() => navigate('/delivery/dashboard')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <Bike className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                      <span>Delivery Partner Hub</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 hidden lg:block text-zinc-600 group-hover:text-white transition-colors" />
                  </button>

                  {/* 10. My Profile */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className={`relative w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer group ${
                      activeTab === 'profile'
                        ? 'bg-[#F47B20]/15 text-white font-bold'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {activeTab === 'profile' && (
                      <motion.div
                        layoutId="activeAdminNavIndicator"
                        className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#F47B20] rounded-r-md hidden lg:block"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <div className="flex items-center gap-3">
                      <User
                        className={`w-4 h-4 transition-colors ${
                          activeTab === 'profile' ? 'text-[#F47B20]' : 'text-emerald-400 group-hover:scale-110 transition-transform'
                        }`}
                      />
                      <span>My Profile</span>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 hidden lg:block transition-transform duration-200 ${
                        activeTab === 'profile' ? 'text-[#F47B20] translate-x-0.5' : 'text-zinc-600 group-hover:text-white'
                      }`}
                    />
                  </button>
                </div>
              </nav>
            </div>

            {/* Bottom Sign Out Option */}
            <div className="pt-3 border-t border-white/10 mt-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* =========================================================================
              RIGHT PANEL: Dynamic Content Stage (Integrated seamlessly in the main frame)
              ========================================================================= */}
          <main className="flex-1 p-5 sm:p-7 lg:p-8 bg-[#121215] overflow-y-auto h-full min-h-0 relative custom-scrollbar">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminOverviewTab
                    stats={stats}
                    orders={orders}
                    restaurants={restaurants}
                    deliveryPartners={deliveryPartners}
                    customers={customers}
                    supportTickets={supportTickets}
                    onNavigateTab={setActiveTab}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'customers' && (
                <motion.div
                  key="customers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminCustomersTab
                    customers={customers}
                    onToggleStatus={handleToggleCustomerStatus}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'restaurants' && (
                <motion.div
                  key="restaurants"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminRestaurantsTab
                    restaurants={restaurants}
                    onUpdateApproval={handleApproveRestaurant}
                    onApproveRestaurant={handleApproveRestaurant}
                    onToggleStatus={handleToggleRestaurantStatus}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {(activeTab === 'delivery' || activeTab === 'delivery-partners') && (
                <motion.div
                  key="delivery"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminDeliveryPartnersTab
                    partners={deliveryPartners}
                    onVerifyPartner={handleVerifyPartner}
                    onToggleStatus={handleTogglePartnerStatus}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'orders' && (
                <motion.div
                  key="orders"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminOrdersTab
                    orders={orders}
                    deliveryPartners={deliveryPartners}
                    onCancelOrder={handleCancelOrder}
                    onRefundOrder={handleRefundOrder}
                    onConfirmCash={handleConfirmCash}
                    onAssignPartner={handleAssignPartner}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'finance' && (
                <motion.div
                  key="finance"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminFinanceTab
                    finance={finance}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'coupons' && (
                <motion.div
                  key="coupons"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminCouponsTab
                    coupons={coupons}
                    onRefresh={fetchAdminData}
                    onAddCoupon={handleAddCoupon}
                    onToggleCoupon={handleToggleCoupon}
                    onDeleteCoupon={handleDeleteCoupon}
                  />
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminReviewsTab
                    reviews={reviews}
                    onRefresh={fetchAdminData}
                    onToggleReport={handleToggleReviewReport}
                    onDeleteReview={handleDeleteReview}
                  />
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminNotificationsTab
                    notifications={notifications}
                    onRefresh={fetchAdminData}
                    onMarkRead={handleMarkNotifRead}
                    onMarkAllRead={handleMarkAllNotifsRead}
                    onBroadcast={handleBroadcastAnnouncement}
                    onNavigateTab={setActiveTab}
                  />
                </motion.div>
              )}

              {activeTab === 'analytics' && (
                <motion.div
                  key="analytics"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminAnalyticsTab
                    orders={orders}
                    restaurants={restaurants}
                    finance={finance}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'activity' && (
                <motion.div
                  key="activity"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminActivityTab
                    activityLogs={activityLogs}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminSettingsTab
                    settings={platformSettings}
                    onRefresh={fetchAdminData}
                    onSaveSettings={async (newSet) => {
                      setPlatformSettings(newSet);
                      try {
                        await api.put('/admin/platform/settings', newSet);
                      } catch (e) {}
                    }}
                  />
                </motion.div>
              )}

              {activeTab === 'platform' && (
                <motion.div
                  key="platform"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminPlatformTab
                    settings={platformSettings}
                    tickets={supportTickets}
                    onResolveTicket={handleResolveTicket}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}

              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <AdminProfileTab
                    user={user}
                    onUpdateUser={(updated) => updateUser(updated)}
                    onRefresh={fetchAdminData}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
        isLoading={loggingOut}
      />
    </CinematicSpotlight>
  );
}
