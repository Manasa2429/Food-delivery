import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LogoutConfirmModal from '../components/LogoutConfirmModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';

// Delivery Components
import DeliveryOverviewTab from '../components/delivery/DeliveryOverviewTab';
import DeliveryRequestsTab from '../components/delivery/DeliveryRequestsTab';
import DeliveryActiveRunTab from '../components/delivery/DeliveryActiveRunTab';
import DeliveryLocationRouteTab from '../components/delivery/DeliveryLocationRouteTab';
import DeliveryPastDeliveriesTab from '../components/delivery/DeliveryPastDeliveriesTab';
import DeliveryEarningsTab from '../components/delivery/DeliveryEarningsTab';
import DeliveryCashCollectionTab from '../components/delivery/DeliveryCashCollectionTab';
import DeliveryPerformanceTab from '../components/delivery/DeliveryPerformanceTab';
import DeliveryBonusesTab from '../components/delivery/DeliveryBonusesTab';
import DeliveryDutyStatusTab from '../components/delivery/DeliveryDutyStatusTab';
import DeliveryProfileTab from '../components/delivery/DeliveryProfileTab';
import DeliveryDocumentsTab from '../components/delivery/DeliveryDocumentsTab';
import DeliveryNotificationsTab from '../components/delivery/DeliveryNotificationsTab';
import DeliverySupportTab from '../components/delivery/DeliverySupportTab';
import DeliverySettingsTab from '../components/delivery/DeliverySettingsTab';

import {
  Bike,
  LayoutDashboard,
  Radio,
  Navigation,
  DollarSign,
  ShieldCheck,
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
  Clock,
  Coins,
  TrendingUp,
  Gift,
  FileText,
  Bell,
  HelpCircle,
  Settings,
  Menu,
  X
} from 'lucide-react';

export default function DeliveryPartnerDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, logout, register } = useAuth();

  // Active tab synced with query param ?tab=...
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  const [partner, setPartner] = useState(null);
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [earningsData, setEarningsData] = useState(null);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [togglingDuty, setTogglingDuty] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load Partner Profile, Stats, Requests & Earnings from real MongoDB
  const loadPartnerData = async () => {
    if (!user) {
      navigate('/login', { replace: true, state: { from: '/delivery/dashboard' } });
      return;
    }
    if (user.role !== 'ROLE_DELIVERY' && user.role !== 'ROLE_ADMIN') {
      navigate('/', { replace: true });
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Profile
      try {
        const pRes = await api.get('/delivery/profile');
        if (pRes.data) {
          const partnerData = pRes.data;

          // Access Control Guard for Delivery Partner
          if (user?.role === 'ROLE_DELIVERY') {
            const st = (partnerData.documentStatus || '').toUpperCase();
            const isApproved = st === 'VERIFIED' || st === 'APPROVED' || partnerData.isActive;

            if (!isApproved) {
              if (st === 'DRAFT') {
                navigate('/delivery/onboarding', { replace: true });
                return;
              }
              if (st === 'CHANGES_REQUIRED') {
                navigate('/delivery/onboarding', {
                  replace: true,
                  state: { changesRequired: true, feedback: partnerData.adminFeedback }
                });
                return;
              }
              if (st === 'REJECTED') {
                navigate('/application-status', {
                  replace: true,
                  state: {
                    type: 'REJECTED',
                    role: 'ROLE_DELIVERY',
                    name: user?.name,
                    email: user?.email,
                    adminFeedback: partnerData.adminFeedback,
                    reviewedAt: partnerData.updatedAt || user?.applicationReviewedAt,
                    referenceNumber: partnerData.id ? 'RIDER-' + partnerData.id.slice(-8).toUpperCase() : null
                  }
                });
                return;
              }
              navigate('/application-status', {
                replace: true,
                state: {
                  type: 'WAITING',
                  role: 'ROLE_DELIVERY',
                  name: user?.name,
                  email: user?.email,
                  submittedAt: partnerData.createdAt || user?.applicationSubmittedAt,
                  referenceNumber: partnerData.id ? 'RIDER-' + partnerData.id.slice(-8).toUpperCase() : null
                }
              });
              return;
            }
          }

          setPartner(partnerData);
        }
      } catch (e) {
        console.warn('Profile fetch note:', e.message);
      }

      // 2. Dashboard Real Stats
      try {
        const sRes = await api.get('/delivery/dashboard-stats');
        if (sRes.data) setStats(sRes.data);
      } catch (e) {
        console.warn('Stats fetch note:', e.message);
      }

      // 3. Requests Feed
      try {
        const rRes = await api.get('/delivery/requests');
        if (rRes.data && Array.isArray(rRes.data)) {
          setRequests(rRes.data);
        }
      } catch (e) {
        console.warn('Requests fetch note:', e.message);
      }

      // 3b. Active Delivery
      try {
        const actRes = await api.get('/delivery/active-order');
        if (actRes.data && (actRes.data.orderId || actRes.data.id)) {
          setActiveOrder(actRes.data);
        } else {
          setActiveOrder(null);
        }
      } catch (e) {
        console.warn('Active order fetch note:', e.message);
      }

      // 4. Earnings
      try {
        const eRes = await api.get('/delivery/earnings');
        if (eRes.data) setEarningsData(eRes.data);
      } catch (e) {
        console.warn('Earnings fetch note:', e.message);
      }

      // 5. Notifications
      try {
        const nRes = await api.get('/delivery/notifications');
        if (nRes.data && Array.isArray(nRes.data)) {
          const unread = nRes.data.filter((n) => !n.isRead).length;
          setUnreadNotifsCount(unread);
        }
      } catch (e) {
        console.warn('Notifications note:', e.message);
      }
    } catch (err) {
      console.error('Failed to load partner dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartnerData();
    const pollInterval = setInterval(() => {
      // Background refresh of requests, active delivery, notifications, and profile duty status
      api.get('/delivery/requests').then((res) => {
        if (res.data && Array.isArray(res.data)) setRequests(res.data);
      }).catch(() => {});
      api.get('/delivery/active-order').then((res) => {
        if (res.data && (res.data.orderId || res.data.id)) {
          setActiveOrder(res.data);
        } else {
          setActiveOrder(null);
        }
      }).catch(() => {});
      api.get('/delivery/notifications').then((res) => {
        if (res.data && Array.isArray(res.data)) {
          const unread = res.data.filter((n) => !n.isRead).length;
          setUnreadNotifsCount(unread);
        }
      }).catch(() => {});
      api.get('/delivery/profile').then((res) => {
        if (res.data) setPartner(res.data);
      }).catch(() => {});
    }, 5000);
    return () => clearInterval(pollInterval);
  }, [user]);

  // Handle Online / Offline Duty toggle
  const handleToggleDuty = async () => {
    const docStatus = (partner?.documentStatus || '').toUpperCase();
    const isDocApproved = docStatus === 'VERIFIED' || docStatus === 'APPROVED';

    if (!isDocApproved && !isOnline) {
      alert('Your documents are pending admin verification. Once the admin approves your documents, you will be able to go online and receive delivery orders.');
      setActiveTab('profile');
      return;
    }

    setTogglingDuty(true);
    try {
      const res = await api.put('/delivery/availability');
      if (res.data) {
        setPartner((prev) => ({
          ...prev,
          isOnline: res.data.isOnline,
          dutyStatus: res.data.dutyStatus
        }));
      } else {
        setPartner((prev) => ({
          ...prev,
          isOnline: !prev?.isOnline,
          dutyStatus: !prev?.isOnline ? 'AVAILABLE' : 'OFFLINE'
        }));
      }
      loadPartnerData();
    } catch (e) {
      setPartner((prev) => ({
        ...prev,
        isOnline: !prev?.isOnline,
        dutyStatus: !prev?.isOnline ? 'AVAILABLE' : 'OFFLINE'
      }));
    } finally {
      setTogglingDuty(false);
    }
  };

  // Accept a Delivery Request (Real DB update, zero silent fallback)
  const handleAcceptRequest = async (orderId) => {
    try {
      const res = await api.post(`/delivery/orders/${orderId}/accept`);
      if (res.data) {
        setActiveOrder(res.data);
      }
      setRequests((prev) => prev.filter((r) => r.orderId !== orderId));
      setActiveTab('active-run');
      loadPartnerData();
    } catch (e) {
      const msg = e.response?.data?.message || 'Could not accept delivery request.';
      alert(msg);
      loadPartnerData();
      throw e;
    }
  };

  // Reject / Pass Order
  const handleRejectRequest = async (orderId, reason) => {
    try {
      await api.post(`/delivery/orders/${orderId}/reject`, { reason });
      setRequests((prev) => prev.filter((r) => r.orderId !== orderId));
      loadPartnerData();
    } catch (e) {
      const msg = e.response?.data?.message || 'Could not pass delivery request.';
      alert(msg);
      loadPartnerData();
      throw e;
    }
  };

  // Complete Delivery (Throws error cleanly on OTP/COD failure)
  const handleCompleteDelivery = async (orderId, otp) => {
    await api.post(`/delivery/orders/${orderId}/deliver`, { otp });

    const earned = activeOrder?.deliveryFeeEarned || 0.0;
    setStats((prev) => ({
      ...prev,
      todayEarnings: (prev?.todayEarnings || 0.0) + earned,
      totalEarnings: (prev?.totalEarnings || 0.0) + earned,
      completedDeliveriesCount: (prev?.completedDeliveriesCount || 0) + 1
    }));

    setActiveOrder(null);
    loadPartnerData();
  };

  // Save Profile
  const handleSaveProfile = async (formData) => {
    const res = await api.put('/delivery/profile', formData);
    if (res.data) setPartner(res.data);
  };

  // Toggle Activation
  const handleToggleActivation = async () => {
    const res = await api.put('/delivery/profile/activation');
    if (res.data) setPartner(res.data);
  };

  // Withdraw Payout
  const handleWithdrawPayout = async () => {
    try {
      await api.post('/delivery/payout/withdraw');
    } catch (e) {
      console.warn('Backend withdraw note:', e.message);
    }
    setEarningsData((prev) => ({
      ...prev,
      pendingPayout: 0.0
    }));
    loadPartnerData();
  };

  const isOnline = Boolean(partner?.isOnline);

  // Status gate: Check if delivery partner is rejected/suspended
  const isRejected =
    user?.role !== 'ROLE_ADMIN' &&
    (user?.status === 'SUSPENDED' || partner?.documentStatus === 'REJECTED');

  if (isRejected) {
    return (
      <Navigate
        to="/application-status"
        state={{
          type: 'REJECTED',
          role: 'ROLE_DELIVERY',
          email: user?.email,
          name: user?.name || partner?.name,
          vehicleType: partner?.vehicleType || user?.vehicleType
        }}
        replace
      />
    );
  }

  // =========================================================================
  // COMPLETE 16-ITEM LEFT SIDEBAR (ORGANIZED IN 3 SIMPLE ENGLISH GROUPS)
  // =========================================================================
  const navGroups = [
    {
      groupTitle: 'MY WORK',
      items: [
        {
          id: 'overview',
          label: 'My Dashboard',
          icon: LayoutDashboard,
          badge: null
        },
        {
          id: 'requests',
          label: 'New Delivery Requests',
          icon: Radio,
          badge: isOnline && requests.length > 0 ? requests.length : null
        },
        {
          id: 'active-run',
          label: 'My Current Delivery',
          icon: Bike,
          badge: activeOrder ? 'LIVE' : null
        },
        {
          id: 'location-route',
          label: 'My Location & Route',
          icon: Navigation,
          badge: null
        },
        {
          id: 'past-deliveries',
          label: 'My Past Deliveries',
          icon: Clock,
          badge: null
        }
      ]
    },
    {
      groupTitle: 'MY MONEY',
      items: [
        {
          id: 'earnings',
          label: 'My Earnings & Payments',
          icon: DollarSign,
          badge: null
        },
        {
          id: 'cash-collection',
          label: 'Cash to Collect',
          icon: Coins,
          badge: null
        },
        {
          id: 'performance',
          label: 'My Performance',
          icon: TrendingUp,
          badge: null
        },
        {
          id: 'bonuses',
          label: 'Bonuses & Rewards',
          icon: Gift,
          badge: null
        }
      ]
    },
    {
      groupTitle: 'MY ACCOUNT',
      items: [
        {
          id: 'profile',
          label: 'My Profile',
          icon: User,
          badge: null
        },
        {
          id: 'support',
          label: 'Help & Support',
          icon: HelpCircle,
          badge: null
        },
        {
          id: 'settings',
          label: 'My Settings',
          icon: Settings,
          badge: null
        }
      ]
    }
  ];

  if (!user) {
    return <Navigate to="/register" state={{ role: 'ROLE_DELIVERY' }} replace />;
  }

  return (
    <CinematicSpotlight
      className="h-screen max-h-screen overflow-hidden bg-[#0B0B0B] text-white pt-20 sm:pt-24 pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white font-sans relative flex flex-col"
      contentClassName="h-full flex flex-col min-h-0 overflow-hidden"
    >
      <div className="max-w-7xl w-full mx-auto flex-1 min-h-0 relative z-10 flex flex-col h-full overflow-hidden">
        {/* =========================================================================
            MAIN ACCOUNT CONTAINER (ONE LARGE RECTANGULAR FRAME, FIXED HEIGHT)
            ========================================================================= */}
        <div className="bg-[#141417] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-full min-h-0">
          {/* Mobile menu toggle bar (visible only on mobile) */}
          <div className="md:hidden flex items-center justify-between p-3.5 bg-[#0e0e11] border-b border-white/10 shrink-0">
            <span className="text-xs font-bold text-white">Delivery Partner Navigation</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-zinc-300 flex items-center gap-1.5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{mobileMenuOpen ? 'Close Menu' : 'Menu'}</span>
            </button>
          </div>

          {/* =========================================================================
              LEFT PANEL: Navigation Sidebar (Independently scrollable)
              ========================================================================= */}
          <aside
            className={`${
              mobileMenuOpen ? 'block' : 'hidden md:flex'
            } w-full md:w-64 lg:w-72 bg-[#0e0e11] border-b md:border-b-0 md:border-r border-white/10 p-4 sm:p-5 flex-col shrink-0 h-auto md:h-full min-h-0 overflow-hidden`}
          >
            {/* Top Section: Profile Card + Duty Toggle (Pinned) */}
            <div className="space-y-3 shrink-0 pb-2">
              {/* Delivery Partner Profile Card in Sidebar */}
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center gap-3">
                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-black border border-white/15 flex-shrink-0 flex items-center justify-center">
                  {partner?.profileImageUrl ? (
                    <img
                      src={partner.profileImageUrl}
                      alt={partner?.name || 'Rider'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-zinc-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <h3 className="text-xs font-bold text-white truncate">
                    {partner?.name || user?.name || 'Delivery Partner'}
                  </h3>
                  <p className="text-[10px] text-zinc-400 font-normal truncate">
                    {partner?.vehicleModel || partner?.vehicleType || 'Two Wheeler'}
                  </p>
                  <div className="flex items-center gap-1 text-[10px] text-[#D6A34A] font-bold">
                    <span>★ {stats?.rating ? stats.rating.toFixed(1) : '0.0'}</span>
                    <span className="text-zinc-500 font-normal">
                      ({stats?.completedDeliveriesCount || 0} deliveries)
                    </span>
                  </div>
                </div>
              </div>

              {/* Option to go to Online or Offline right below profile pic / card */}
              <button
                type="button"
                onClick={handleToggleDuty}
                disabled={togglingDuty}
                className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                  isOnline
                    ? 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    {isOnline && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    )}
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isOnline ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
                  </span>
                  <span className="text-zinc-400 font-normal">Duty:</span>
                  <span className={isOnline ? 'text-emerald-400 font-bold' : 'text-zinc-400 font-bold'}>
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                  isOnline ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {togglingDuty ? '...' : (isOnline ? 'Go Offline' : 'Go Online')}
                </span>
              </button>
            </div>

            {/* Middle Nav Items: Independently scrollable left panel, separated by lines like Admin */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-0.5 min-h-0 pt-1">
              <nav className="space-y-1">
                {navGroups.map((group, groupIdx) => (
                  <div key={groupIdx} className="space-y-1">
                    {groupIdx > 0 && (
                      <div className="my-2.5 border-t border-white/10 mx-1" />
                    )}

                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer text-left relative ${
                            isActive
                              ? 'bg-gradient-to-r from-[#F47B20]/20 via-[#F47B20]/10 to-transparent text-white font-bold'
                              : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeRiderNavIndicator"
                              className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#F47B20] rounded-r-md hidden md:block"
                              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                            />
                          )}

                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 flex-shrink-0 transition-colors ${
                                isActive ? 'text-[#F47B20]' : 'text-zinc-400'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </div>

                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {item.badge !== null && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums font-bold ${
                                  item.badge === 'LIVE'
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse'
                                    : item.badge === 'ONLINE'
                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                    : item.badge === 'OFFLINE'
                                    ? 'bg-zinc-800 text-zinc-400 border border-white/10'
                                    : isActive
                                    ? 'bg-[#F47B20]/30 text-white'
                                    : 'bg-white/10 text-zinc-300'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                            <ChevronRight
                              className={`w-3.5 h-3.5 hidden md:block transition-transform duration-200 ${
                                isActive ? 'text-[#F47B20] translate-x-0.5' : 'text-zinc-600'
                              }`}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </div>

            {/* Bottom Actions: Sign Out (pinned at bottom, never scrolls out of view) */}
            <div className="pt-3 border-t border-white/10 mt-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* =========================================================================
              RIGHT PANEL: Dynamic Content Stage (Independently scrollable)
              ========================================================================= */}
          <main className="flex-1 p-5 sm:p-7 lg:p-8 bg-[#121215] overflow-y-auto h-full min-h-0 relative custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryOverviewTab
                  stats={stats}
                  partner={partner}
                  requests={isOnline ? requests : []}
                  activeOrder={activeOrder}
                  onNavigateTab={setActiveTab}
                  onToggleDuty={handleToggleDuty}
                  onAcceptRequest={handleAcceptRequest}
                />
              </motion.div>
            )}

            {activeTab === 'requests' && (
              <motion.div
                key="tab-requests"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryRequestsTab
                  requests={isOnline ? requests : []}
                  onAcceptRequest={handleAcceptRequest}
                  onRejectRequest={handleRejectRequest}
                  onRefresh={loadPartnerData}
                  isOnline={isOnline}
                  onGoOnline={handleToggleDuty}
                />
              </motion.div>
            )}

            {activeTab === 'active-run' && (
              <motion.div
                key="tab-active-run"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryActiveRunTab
                  activeOrder={activeOrder}
                  onCompleteDelivery={handleCompleteDelivery}
                  onNavigateTab={setActiveTab}
                  onRefresh={loadPartnerData}
                />
              </motion.div>
            )}

            {activeTab === 'location-route' && (
              <motion.div
                key="tab-location-route"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryLocationRouteTab
                  partner={partner}
                  activeOrder={activeOrder}
                />
              </motion.div>
            )}

            {activeTab === 'past-deliveries' && (
              <motion.div
                key="tab-past-deliveries"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryPastDeliveriesTab />
              </motion.div>
            )}

            {activeTab === 'earnings' && (
              <motion.div
                key="tab-earnings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryEarningsTab
                  earningsData={earningsData}
                  partner={partner}
                  onWithdrawPayout={handleWithdrawPayout}
                />
              </motion.div>
            )}

            {activeTab === 'cash-collection' && (
              <motion.div
                key="tab-cash-collection"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryCashCollectionTab />
              </motion.div>
            )}

            {activeTab === 'performance' && (
              <motion.div
                key="tab-performance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryPerformanceTab />
              </motion.div>
            )}

            {activeTab === 'bonuses' && (
              <motion.div
                key="tab-bonuses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryBonusesTab
                  stats={stats}
                  earningsData={earningsData}
                />
              </motion.div>
            )}

            {(activeTab === 'profile' || activeTab === 'documents' || activeTab === 'duty-status') && (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryProfileTab
                  partner={partner}
                  onSaveProfile={handleSaveProfile}
                  onToggleActivation={handleToggleActivation}
                />
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div
                key="tab-notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliveryNotificationsTab />
              </motion.div>
            )}

            {activeTab === 'support' && (
              <motion.div
                key="tab-support"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliverySupportTab />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="tab-settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DeliverySettingsTab
                  partner={partner}
                  onOpenLogoutModal={() => setShowLogoutModal(true)}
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
        onConfirm={async () => {
          setLoggingOut(true);
          try {
            await logout();
            setShowLogoutModal(false);
            navigate('/');
          } catch (e) {
            console.error(e);
          } finally {
            setLoggingOut(false);
          }
        }}
        isLoggingOut={loggingOut}
      />
    </CinematicSpotlight>
  );
}
