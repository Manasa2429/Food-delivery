import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LogoutConfirmModal from '../components/LogoutConfirmModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';
import PartnerOverviewTab from '../components/partner/PartnerOverviewTab';
import PartnerOrdersTab from '../components/partner/PartnerOrdersTab';
import PartnerMenuTab from '../components/partner/PartnerMenuTab';
import PartnerSettingsTab from '../components/partner/PartnerSettingsTab';
import PartnerReviewsTab from '../components/partner/PartnerReviewsTab';
import PartnerFinanceTab from '../components/partner/PartnerFinanceTab';
import PartnerVerificationTab from '../components/partner/PartnerVerificationTab';
import PartnerDeliveryTab from '../components/partner/PartnerDeliveryTab';
import PartnerProfileTab from '../components/partner/PartnerProfileTab';
import PartnerPromotionsTab from '../components/partner/PartnerPromotionsTab';
import PartnerNotificationsTab from '../components/partner/PartnerNotificationsTab';
import PartnerSupportTab from '../components/partner/PartnerSupportTab';
import PartnerReportsTab from '../components/partner/PartnerReportsTab';
import ApplicationStatusModal from '../components/auth/ApplicationStatusModal';
import {
  Store,
  LayoutDashboard,
  Bell,
  UtensilsCrossed,
  Settings,
  Star,
  DollarSign,
  Power,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  LogIn,
  UserPlus,
  ArrowRight,
  LogOut,
  ChevronRight,
  User,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  FileText,
  Tag,
  Bike,
  LifeBuoy,
  FileBarChart,
  MessageSquare,
  PackageCheck
} from 'lucide-react';

export default function RestaurantDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, logout, register, updateUser } = useAuth();

  // Active tab synced with query param ?tab=...
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  const [restaurant, setRestaurant] = useState(null);
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [togglingStore, setTogglingStore] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Helper to determine if restaurant has been approved by admin
  const isRestaurantApproved = (rest) => {
    if (!rest) return false;
    const v = (rest.verificationStatus || '').toUpperCase();
    const a = (rest.approvalStatus || '').toUpperCase();
    return v === 'VERIFIED' || v === 'APPROVED' || a === 'APPROVED';
  };

  // Authentication View states for unauthenticated / non-partner users
  const [authViewTab, setAuthViewTab] = useState('login'); // 'login' or 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Partner Registration Form state
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    businessName: '',
    businessAddress: '',
    cuisineTypes: 'South Indian, Biryani, Fast Food'
  });

  // Create restaurant profile if partner user has no restaurant linked yet
  const [creatingRestaurant, setCreatingRestaurant] = useState(false);
  const [newRestName, setNewRestName] = useState('');
  const [newRestAddress, setNewRestAddress] = useState('');
  const [newRestCity, setNewRestCity] = useState('Bengaluru');

  // Load the authenticated owner's restaurant data
  const loadRestaurantData = async () => {
    if (!user) {
      navigate('/login', { replace: true, state: { from: '/restaurant/dashboard' } });
      return;
    }

    if (user.role !== 'ROLE_RESTAURANT' && user.role !== 'ROLE_ADMIN') {
      navigate('/', { replace: true });
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);

      // 1. Fetch only the current owner's restaurant
      const myRestRes = await api.get('/partner/restaurants/my-restaurant');
      const rest = myRestRes.data;

      // Access Control Guard: Enforce strict latest application status from MongoDB
      if (user.role === 'ROLE_RESTAURANT') {
        const v = (rest?.verificationStatus || '').toUpperCase();
        const apprv = (rest?.approvalStatus || '').toUpperCase();

        if (!rest || v === 'DRAFT') {
          navigate('/restaurant/onboarding', { replace: true });
          return;
        }
        if (v === 'CHANGES_REQUIRED') {
          navigate('/restaurant/onboarding', {
            replace: true,
            state: { changesRequired: true, feedback: rest?.adminFeedback }
          });
          return;
        }
        if (v === 'REJECTED' || apprv === 'REJECTED') {
          navigate('/application-status', {
            replace: true,
            state: {
              type: 'REJECTED',
              role: 'ROLE_RESTAURANT',
              email: user.email,
              name: user.name,
              adminFeedback: rest?.adminFeedback || user?.adminFeedback,
              reviewedAt: rest?.updatedAt || user?.applicationReviewedAt,
              referenceNumber: rest?.id ? 'REST-' + rest.id.slice(-8).toUpperCase() : null
            }
          });
          return;
        }
        if (v === 'PENDING_VERIFICATION' || v === 'RESUBMITTED' || apprv === 'CLAIM_PENDING' || (!rest.isActive && v !== 'VERIFIED')) {
          navigate('/application-status', {
            replace: true,
            state: {
              type: 'WAITING',
              role: 'ROLE_RESTAURANT',
              email: user.email,
              name: user.name,
              submittedAt: rest?.createdAt || user?.applicationSubmittedAt,
              referenceNumber: rest?.id ? 'REST-' + rest.id.slice(-8).toUpperCase() : null
            }
          });
          return;
        }
      }

      setRestaurant(rest);

      // 2. Fetch stats for this restaurant
      if (rest?.id) {
        const statsRes = await api.get(`/partner/restaurants/${rest.id}/stats`);
        setStats(statsRes.data);
      }

      // 3. Only if ADMIN, fetch all restaurants for administrative oversight
      if (user.role === 'ROLE_ADMIN') {
        const allRes = await api.get('/partner/restaurants/all');
        setAllRestaurants(allRes.data || []);
      } else {
        setAllRestaurants([]);
      }
    } catch (err) {
      console.error('Failed to load restaurant data:', err);
      const errData = err.response?.data;
      if (errData?.code === 'ACCOUNT_PENDING_APPROVAL') {
        navigate('/application-status', {
          replace: true,
          state: {
            type: 'WAITING',
            role: 'ROLE_RESTAURANT',
            email: user?.email
          }
        });
        return;
      } else if (errData?.code === 'ACCOUNT_REJECTED') {
        navigate('/application-status', {
          replace: true,
          state: {
            type: 'REJECTED',
            role: 'ROLE_RESTAURANT',
            email: user?.email,
            adminFeedback: errData?.adminFeedback
          }
        });
        return;
      } else {
        setErrorMsg(errData?.message || 'Failed to load restaurant information.');
      }
      setRestaurant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurantData();
  }, [user]);

  // Admin-only restaurant switcher
  const handleAdminSelectRestaurant = async (selectedId) => {
    if (user?.role !== 'ROLE_ADMIN') return;
    try {
      setLoading(true);
      const [restRes, statsRes] = await Promise.all([
        api.get(`/partner/restaurants/${selectedId}`),
        api.get(`/partner/restaurants/${selectedId}/stats`)
      ]);
      setRestaurant(restRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Failed to switch restaurant:', err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle store online / offline availability
  const handleToggleStoreOpen = async () => {
    if (!restaurant) return;
    if (!isRestaurantApproved(restaurant)) {
      alert("Your restaurant is waiting for admin approval before it can go online.");
      return;
    }
    setTogglingStore(true);
    try {
      const isCurrentlyOpen = restaurant.open !== false && restaurant.isOpen !== false;
      const nextOpen = !isCurrentlyOpen;
      const res = await api.put(`/partner/restaurants/${restaurant.id}`, {
        ...restaurant,
        open: nextOpen,
        isOpen: nextOpen
      });
      setRestaurant(res.data);
      if (stats) {
        setStats((prev) => ({ ...prev, isOpen: nextOpen, open: nextOpen }));
      }
    } catch (err) {
      console.error('Failed to toggle store availability:', err);
    } finally {
      setTogglingStore(false);
    }
  };

  // Quick switch helper for testing demo partner accounts
  const handleQuickLogin = async (email, password = 'password123') => {
    setAuthSubmitting(true);
    setAuthError('');
    try {
      logout();
      await login(email, password);
    } catch (err) {
      console.error('Quick login failed:', err);
      setAuthError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Custom Partner Login
  const handlePartnerLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      await login(authEmail, authPassword);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Invalid partner email or password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Partner Registration
  const handlePartnerRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      await register({
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        phone: regForm.phone,
        role: 'ROLE_RESTAURANT',
        businessName: regForm.businessName,
        businessAddress: regForm.businessAddress
      });
      // Auth context automatically sets user and triggers data reload
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Registration failed. Email may already be in use.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Handle Create Restaurant if partner has no restaurant yet
  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setCreatingRestaurant(true);
    try {
      const payload = {
        name: newRestName || `${user.name}'s Kitchen`,
        address: newRestAddress || 'Bengaluru, Karnataka',
        city: newRestCity || 'Bengaluru',
        phone: user.phone || '+91 80 4123 4567',
        email: user.email,
        open: true,
        verificationStatus: 'PENDING_VERIFICATION'
      };
      const res = await api.post('/partner/restaurants', payload);
      setRestaurant(res.data);
      await loadRestaurantData();
    } catch (err) {
      console.error('Failed to create restaurant profile:', err);
      alert(err.response?.data?.message || 'Failed to create restaurant profile.');
    } finally {
      setCreatingRestaurant(false);
    }
  };

  // Sign out confirmation handler
  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setShowLogoutModal(false);
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleRestaurantUpdated = (updated) => {
    setRestaurant(updated);
  };

  const pendingCount = stats?.pendingOrders || 0;
  const isAdmin = user?.role === 'ROLE_ADMIN';

  // Navigation items matching simple English requirements (13 tabs)
  const navigationItems = [
    {
      id: 'overview',
      label: 'Dashboard Overview',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'orders',
      label: 'Live Orders',
      icon: Bell,
      badge: pendingCount > 0 ? pendingCount : null,
      badgeColor: 'bg-[#F47B20]'
    },
    {
      id: 'menu',
      label: 'Menu & Food Items',
      icon: UtensilsCrossed,
      badge: null
    },
    {
      id: 'settings',
      label: 'Restaurant Details',
      icon: Store,
      badge: null
    },
    {
      id: 'reviews',
      label: 'Customer Reviews',
      icon: Star,
      badge: (stats?.reviewCount > 0 && stats?.rating > 0) ? Number(stats.rating).toFixed(1) : null,
      badgeColor: 'bg-amber-500/30 text-[#D6A34A]'
    },
    {
      id: 'finance',
      label: 'Sales & Earnings',
      icon: DollarSign,
      badge: null
    },
    {
      id: 'promotions',
      label: 'Promotions & Offers',
      icon: Tag,
      badge: null
    },
    {
      id: 'delivery',
      label: 'Delivery & Pickup',
      icon: Bike,
      badge: (stats?.readyForPickupOrders || 0) > 0 ? stats.readyForPickupOrders : null,
      badgeColor: 'bg-blue-500/30 text-blue-300'
    },
    {
      id: 'reports',
      label: 'Restaurant Reports',
      icon: FileBarChart,
      badge: null
    },
    {
      id: 'support',
      label: 'Help & Support',
      icon: LifeBuoy,
      badge: null
    }
  ];

  // =========================================================================
  // VIEW 1: USER IS NOT LOGGED IN -> Redirect directly to Signup Page
  // =========================================================================
  if (!user) {
    return <Navigate to="/register" state={{ role: 'ROLE_RESTAURANT' }} replace />;
  }

  // =========================================================================
  // VIEW 2: LOGGED IN USER IS A CUSTOMER (ACCESS GUIDANCE)
  // =========================================================================
  if (user.role !== 'ROLE_RESTAURANT' && user.role !== 'ROLE_ADMIN') {
    return (
      <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-20 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white">
        <div className="max-w-2xl mx-auto">
          <div className="bg-[#141418] border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 text-[#D6A34A] border border-amber-500/25 flex items-center justify-center mx-auto shadow-lg">
              <ShieldAlert className="w-8 h-8 text-[#F47B20]" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-[#D6A34A] border border-amber-500/30 mb-2">
                Customer Account Active
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Restaurant Partner Portal
              </h2>
              <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                You are currently signed in as <strong className="text-white">{user.name}</strong> (<span className="text-[#D6A34A]">{user.email}</span>) with role <span className="font-bold uppercase tracking-wider">{user.role}</span>.
              </p>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                This portal contains confidential business revenue, order fulfillment, and kitchen management tools. Please switch to a Restaurant Partner account or register your own restaurant.
              </p>
            </div>

            {/* Quick Demo Switcher */}
            <div className="space-y-2.5 pt-2 text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                1-Click Switch to Demo Partner:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('owner.truffles@foodiego.com')}
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-between text-xs font-semibold text-white transition cursor-pointer"
                >
                  <span>🍔 Truffles Owner</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#F47B20]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('owner.meghana@foodiego.com')}
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-between text-xs font-semibold text-white transition cursor-pointer"
                >
                  <span>🍛 Meghana Foods</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#F47B20]" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login', { state: { from: '/restaurant/dashboard' } });
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Sign Out & Switch Account
              </button>
              <Link
                to="/"
                className="w-full sm:w-auto px-5 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold rounded-xl border border-white/10 transition text-center"
              >
                Return to Storefront
              </Link>
            </div>
          </div>
        </div>
      </CinematicSpotlight>
    );
  }

  // =========================================================================
  // VIEW 2.5: REJECTED ACCOUNT (SHOW VIDEO SCREENS)
  // =========================================================================
  const isRejected =
    user?.role !== 'ROLE_ADMIN' && (
      user?.status === 'SUSPENDED' ||
      (restaurant && (restaurant.approvalStatus === 'REJECTED' || restaurant.verificationStatus === 'REJECTED'))
    );

  if (isRejected) {
    return (
      <Navigate
        to="/application-status"
        state={{
          type: 'REJECTED',
          role: 'ROLE_RESTAURANT',
          email: user?.email,
          name: user?.name || restaurant?.name,
          businessName: restaurant?.name || user?.businessName
        }}
        replace
      />
    );
  }

  // =========================================================================
  // VIEW 3: LOADING RESTAURANT DATA
  // =========================================================================
  if (loading && !restaurant) {
    return (
      <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto text-center py-24 space-y-3">
          <div className="w-10 h-10 border-3 border-[#F47B20] border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="font-bold text-white text-base">Loading Restaurant Hub...</h3>
          <p className="text-xs text-zinc-400">Authenticating partner kitchen network credentials</p>
        </div>
      </CinematicSpotlight>
    );
  }

  // =========================================================================
  // VIEW 4: PARTNER ACCOUNT WITH NO RESTAURANT LINKED YET
  // =========================================================================
  if (!restaurant) {
    return (
      <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto">
          <div className="bg-[#141418] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-5">
            <Store className="w-14 h-14 text-[#D6A34A] mx-auto" />
            <div>
              <h2 className="text-xl font-bold text-white">Create Restaurant Profile</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Your partner account ({user.email}) is active, but needs a restaurant listing setup.
              </p>
            </div>

            <form onSubmit={handleCreateRestaurant} className="space-y-3 text-xs text-left">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Restaurant Name *</label>
                <input
                  type="text"
                  required
                  value={newRestName}
                  onChange={(e) => setNewRestName(e.target.value)}
                  placeholder={`${user.name}'s Kitchen`}
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Address *</label>
                <input
                  type="text"
                  required
                  value={newRestAddress}
                  onChange={(e) => setNewRestAddress(e.target.value)}
                  placeholder="Koramangala, Bengaluru"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={newRestCity}
                  onChange={(e) => setNewRestCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />
              </div>

              <button
                type="submit"
                disabled={creatingRestaurant}
                className="w-full py-3 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white font-bold rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                <span>{creatingRestaurant ? 'Creating Restaurant...' : 'Create & Launch Restaurant'}</span>
              </button>
            </form>
          </div>
        </div>
      </CinematicSpotlight>
    );
  }

  // =========================================================================
  // VIEW 5: RESTAURANT OWNER DASHBOARD
  // Card-only scrolling architecture: Page height locked, card scrolls internally!
  // =========================================================================
  return (
    <CinematicSpotlight
      className="h-screen max-h-screen overflow-hidden bg-[#0B0B0B] text-white pt-20 sm:pt-24 pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white font-sans relative flex flex-col"
      contentClassName="h-full flex flex-col min-h-0 overflow-hidden"
    >
      {/* Background ambient lighting orbs */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#F47B20]/5 rounded-full blur-[180px] pointer-events-none -z-10" />

      <div className="max-w-7xl w-full mx-auto flex-1 min-h-0 relative z-10 flex flex-col h-full overflow-hidden">
        {/* =========================================================================
            ONE LARGE, RECTANGULAR ACCOUNT CONTAINER (Card stays fixed, only right panel scrolls)
            ========================================================================= */}
        <div className="bg-[#141418] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col lg:flex-row h-full min-h-0">

          {/* =========================================================================
              LEFT PANEL: Account & Partner Navigation (Fixed height, no gap)
              ========================================================================= */}
          <aside className="w-full lg:w-72 bg-[#17171d]/90 border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 flex flex-col shrink-0 h-auto lg:h-full min-h-0 overflow-hidden">
            {/* Restaurant Identity Profile Card (Compact & sleek, matching Delivery Partner) */}
            <div
                onClick={() => setActiveTab('profile')}
                title="View & Edit Owner Profile"
                className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center gap-3 cursor-pointer group hover:border-white/20 transition shrink-0"
              >
                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-black border border-white/15 shrink-0 flex items-center justify-center">
                  <img
                    src={
                      restaurant.logoUrl ||
                      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80';
                    }}
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  {isAdmin ? (
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase px-2 py-0.2 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Admin Mode
                      </span>
                      <select
                        value={restaurant.id}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleAdminSelectRestaurant(e.target.value)}
                        className="text-xs font-bold text-white bg-transparent border border-white/15 rounded-lg px-2 py-0.5 cursor-pointer focus:outline-none w-full"
                      >
                        {allRestaurants.map((r) => (
                          <option key={r.id} value={r.id} className="bg-[#141418] text-white">
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-xs font-bold text-white truncate group-hover:text-[#F47B20] transition-colors">
                        {restaurant.name}
                      </h3>
                      <p className="text-[10px] text-zinc-400 font-normal truncate">
                        {restaurant.city || 'Bengaluru'} • Owner: {user.name}
                      </p>
                    </>
                  )}

                  <div className="flex items-center gap-1.5 pt-0.5">
                    {isRestaurantApproved(restaurant) ? (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Approved & Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.2 rounded-full bg-amber-500/15 border border-amber-500/30 text-[#D6A34A]">
                        <Clock className="w-2.5 h-2.5" /> Waiting for Approval
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Online / Offline Store Switch */}
              <div className="mt-2 shrink-0">
                <button
                  type="button"
                  disabled={togglingStore || !isRestaurantApproved(restaurant)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleStoreOpen();
                  }}
                  title={!isRestaurantApproved(restaurant) ? 'Waiting for admin approval before going online' : ''}
                  className={`w-full py-1.5 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-2 border transition cursor-pointer ${
                    !isRestaurantApproved(restaurant)
                      ? 'bg-zinc-800/80 border-white/10 text-zinc-400 cursor-not-allowed opacity-80'
                      : (restaurant.open !== false && restaurant.isOpen !== false)
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-300 hover:bg-rose-500/25'
                  }`}
                >
                  <Power className={`w-3.5 h-3.5 ${!isRestaurantApproved(restaurant) ? 'text-zinc-500' : (restaurant.open !== false && restaurant.isOpen !== false) ? 'text-emerald-400 animate-pulse' : 'text-rose-400'}`} />
                  <span>
                    {!isRestaurantApproved(restaurant)
                      ? 'Waiting for Admin Approval'
                      : (restaurant.open !== false && restaurant.isOpen !== false)
                      ? 'Store Online (Live)'
                      : 'Store Closed (Offline)'}
                  </span>
                </button>
              </div>

            {/* Navigation Items + Footer (Zero gap between Help & Support and My Profile) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-0 lg:pr-1 min-h-0 pt-2 space-y-1">
              <nav className="space-y-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer shrink-0 lg:shrink ${
                        isActive
                          ? 'bg-[#F47B20]/15 text-white font-bold'
                          : 'text-zinc-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {/* Active Left Vertical Accent Indicator */}
                      {isActive && (
                        <motion.div
                          layoutId="activePartnerNavIndicator"
                          className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#F47B20] rounded-r-md hidden lg:block"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}

                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`w-4 h-4 transition-colors ${
                            isActive ? 'text-[#F47B20]' : 'text-zinc-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {item.badge !== null && item.badge !== undefined && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums font-bold ${
                            item.badgeColor || (isActive ? 'bg-[#F47B20]/30 text-white' : 'bg-white/10 text-zinc-300')
                          }`}>
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight
                          className={`w-3.5 h-3.5 hidden lg:block transition-transform duration-200 ${
                            isActive ? 'text-[#F47B20] translate-x-0.5' : 'text-zinc-600'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Sidebar Bottom Actions: Directly attached below Help & Support with ZERO gap */}
              <div className="pt-1.5 border-t border-white/10 mt-1 space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer group ${
                    activeTab === 'profile'
                      ? 'bg-[#F47B20]/15 text-white font-bold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <User className={`w-4 h-4 transition-colors ${activeTab === 'profile' ? 'text-[#F47B20]' : 'text-emerald-400 group-hover:scale-110 transition-transform'}`} />
                    <span>My Profile</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 ${activeTab === 'profile' ? 'text-[#F47B20]' : 'text-zinc-600 group-hover:text-white'}`} />
                </button>

                <Link
                  to={`/restaurants/${restaurant.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition"
                >
                  <ExternalLink className="w-4 h-4 text-[#D6A34A]" />
                  <span>View Public Storefront</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowLogoutModal(true)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* =========================================================================
              RIGHT PANEL: Dynamic Content Stage (ONLY THIS SCROLLS)
              ========================================================================= */}
          <main className="flex-1 p-5 sm:p-7 lg:p-8 bg-[#121215] overflow-y-auto h-full min-h-0 relative custom-scrollbar">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerOverviewTab
                    restaurant={restaurant}
                    stats={stats}
                    onSelectTab={setActiveTab}
                    onRefresh={loadRestaurantData}
                  />
                </motion.div>
              )}

              {activeTab === 'orders' && (
                <motion.div
                  key="orders"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerOrdersTab
                    restaurant={restaurant}
                    onOrderUpdated={loadRestaurantData}
                  />
                </motion.div>
              )}

              {activeTab === 'menu' && (
                <motion.div
                  key="menu"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerMenuTab
                    restaurant={restaurant}
                  />
                </motion.div>
              )}

              {(activeTab === 'settings' || activeTab === 'verification') && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerSettingsTab
                    restaurant={restaurant}
                    onRestaurantUpdated={handleRestaurantUpdated}
                  />
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerReviewsTab
                    restaurant={restaurant}
                  />
                </motion.div>
              )}

              {activeTab === 'finance' && (
                <motion.div
                  key="finance"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerFinanceTab
                    restaurant={restaurant}
                    stats={stats}
                    onRestaurantUpdated={handleRestaurantUpdated}
                  />
                </motion.div>
              )}



              {activeTab === 'promotions' && (
                <motion.div
                  key="promotions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerPromotionsTab
                    restaurant={restaurant}
                    onRestaurantUpdated={handleRestaurantUpdated}
                  />
                </motion.div>
              )}

              {activeTab === 'delivery' && (
                <motion.div
                  key="delivery"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerDeliveryTab
                    restaurant={restaurant}
                    onOrderUpdated={loadRestaurantData}
                  />
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerNotificationsTab
                    restaurant={restaurant}
                  />
                </motion.div>
              )}

              {activeTab === 'support' && (
                <motion.div
                  key="support"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerSupportTab
                    restaurant={restaurant}
                    user={user}
                  />
                </motion.div>
              )}

              {activeTab === 'reports' && (
                <motion.div
                  key="reports"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerReportsTab
                    restaurant={restaurant}
                    stats={stats}
                  />
                </motion.div>
              )}

              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <PartnerProfileTab
                    user={user}
                    onUpdateUser={updateUser}
                    onRefresh={loadRestaurantData}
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
        onConfirm={handleConfirmLogout}
        loading={loggingOut}
      />
    </CinematicSpotlight>
  );
}
