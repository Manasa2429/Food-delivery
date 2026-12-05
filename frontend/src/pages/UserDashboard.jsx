import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useLocationContext } from '../context/LocationContext';
import api from '../api/axios';
import LogoutConfirmModal from '../components/LogoutConfirmModal';
import InvoiceModal from '../components/InvoiceModal';
import ReviewModal from '../components/ReviewModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';
import Profile3DSection from '../components/dashboard/Profile3DSection';
import Wishlist3DCarousel from '../components/wishlist/Wishlist3DCarousel';
import OrderHistoryTimeline from '../components/orders/OrderHistoryTimeline';
import {
  User,
  Heart,
  Package,
  LogOut,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

const UserDashboard = ({ initialTab = 'profile' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Active tab synced with query param ?tab=...
  const activeTab = searchParams.get('tab') || initialTab;

  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  const { user, updateUser, logout } = useAuth();
  const { savedAddresses, setIsMapModalOpen, selectLocation, currentLocation } =
    useLocationContext();
  const { wishlistDetails, favoriteItems, toggleFavoriteItem } = useFavorites();
  const { cartItems, addToCart, clearCart } = useCart();

  // Modals state
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState(null);

  // Profile Edit State
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password Change State
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Wishlist State
  const [serverWishlist, setServerWishlist] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  // Orders State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  // Load wishlist items when tab is favourites
  useEffect(() => {
    if (activeTab === 'favourites') {
      fetchWishlistItems();
    }
  }, [activeTab, favoriteItems]);

  // Load orders when tab is orders
  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchWishlistItems = async () => {
    setLoadingWishlist(true);
    try {
      const res = await api.get('/users/wishlist-items');
      if (res.data) {
        setServerWishlist(res.data);
      }
    } catch (err) {
      console.error('Failed to load server wishlist:', err);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    setOrdersError('');
    try {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data || []);
    } catch (err) {
      console.error('Failed to load user orders:', err);
      setOrdersError('Could not load your orders. Please try again.');
    } finally {
      setLoadingOrders(false);
    }
  };

  // Combine local and server wishlist items
  const allWishlistDishes = useMemo(() => {
    const map = new Map();
    (wishlistDetails || []).forEach((d) => {
      if (favoriteItems.includes(d.id)) {
        map.set(d.id, d);
      }
    });
    (serverWishlist || []).forEach((d) => {
      if (favoriteItems.includes(d.id)) {
        map.set(d.id, { ...(map.get(d.id) || {}), ...d });
      }
    });
    return Array.from(map.values());
  }, [serverWishlist, wishlistDetails, favoriteItems]);

  const handleSaveProfile = async ({ name, phone }) => {
    setSavingProfile(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const res = await api.put('/users/profile', {
        name,
        phone
      });

      if (res.data) {
        updateUser(res.data);
      }
      setProfileSuccess('Profile details updated successfully!');
      setTimeout(() => setProfileSuccess(''), 4000);
      return true;
    } catch (err) {
      console.error('Failed to update profile:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to update profile details.';
      setProfileError(msg);
      return false;
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async ({ currentPassword, newPassword }) => {
    setPasswordError('');
    setPasswordSuccess('');
    setSavingPassword(true);

    try {
      await api.post('/users/change-password', {
        currentPassword,
        newPassword
      });

      setPasswordSuccess('Password changed successfully!');
      setTimeout(() => setPasswordSuccess(''), 3000);
      return true;
    } catch (err) {
      console.error('Failed to change password:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to change password.';
      setPasswordError(msg);
      return false;
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAddToCartFromWishlist = (dish) => {
    const restaurantObj = {
      id: dish.restaurantId,
      name: dish.restaurantName || 'Bengaluru Restaurant',
      address: dish.restaurantAddress || 'Bengaluru',
      deliveryFee: dish.deliveryFee || 35,
      deliveryTimeMin: dish.deliveryTimeMin || 30
    };
    addToCart(restaurantObj, dish);
  };

  const getItemQuantityInCart = (itemId) => {
    const found = cartItems.find((i) => i.itemId === itemId);
    return found ? found.quantity : 0;
  };

  const handleReorder = (order) => {
    if (!order.items || order.items.length === 0) return;
    clearCart();
    const fakeRestaurant = {
      id: order.restaurantId,
      name: order.restaurantName,
      address: order.restaurantAddress,
      deliveryFee: order.pricing?.deliveryFee || 35,
      deliveryTimeMin: 30
    };
    order.items.forEach((item) => {
      const foodItem = {
        id: item.menuItemId || item.id,
        name: item.name,
        price: item.price,
        isVeg: item.isVeg != null ? item.isVeg : true,
        imageUrl: item.imageUrl
      };
      for (let q = 0; q < (item.quantity || 1); q++) {
        addToCart(fakeRestaurant, foodItem, item.specialInstructions || '');
      }
    });
    navigate('/cart');
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      logout();
      setShowLogoutModal(false);
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  if (!user) return null;

  // Exact 3D Section Transitions preserved as selected:
  // 1. Gently tilts backward
  // 2. Reduces in scale
  // 3. Fades out smoothly
  // 4. Enters with subtle 3D perspective rotation
  // 5. Gradually returns to normal position (600-900ms)
  const sectionVariants = {
    initial: {
      opacity: 0,
      scale: 0.97,
      rotateX: -4,
      y: 12,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
    },
    animate: {
      opacity: 1,
      scale: 1,
      rotateX: 0,
      y: 0,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
    },
    exit: {
      opacity: 0,
      scale: 0.97,
      rotateX: 4,
      y: -12,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
    }
  };

  const navigationItems = [
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      badge: null
    },
    {
      id: 'favourites',
      label: 'Favourites',
      icon: Heart,
      badge: favoriteItems.length > 0 ? favoriteItems.length : null
    },
    {
      id: 'orders',
      label: 'Order History',
      icon: Package,
      badge: orders.length > 0 ? orders.length : null
    }
  ];

  return (
    <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-20 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#F47B20]/5 rounded-full blur-[180px] pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto">
        {/* =========================================================================
            ONE LARGE, RECTANGULAR ACCOUNT CONTAINER (Swiggy-inspired architecture)
            Both left navigation and right dynamic content visually belong to this single frame.
            ========================================================================= */}
        <div className="bg-[#141418] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col md:flex-row min-h-[660px]">

          {/* =========================================================================
              LEFT PANEL: Account Navigation (Visually integrated in main container)
              ========================================================================= */}
          <aside className="w-full md:w-64 lg:w-72 bg-[#17171d]/90 border-b md:border-b-0 md:border-r border-white/10 p-5 sm:p-6 flex flex-col justify-between shrink-0">
            <div>
              {/* User Account Identity Header */}
              <div className="flex items-center md:flex-col md:text-center gap-3.5 pb-5 border-b border-white/10">
                <div className="relative">
                  <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full p-0.5 bg-gradient-to-br from-[#F47B20] to-[#D6A34A] shadow-md shadow-[#F47B20]/20 shrink-0">
                    <div className="w-full h-full bg-[#1A1A1F] rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl">
                      {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-6 h-6 text-zinc-300" />}
                    </div>
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight truncate max-w-[180px]">
                    {user.name || 'FoodWala Member'}
                  </h3>
                  <p className="text-xs text-zinc-400 truncate max-w-[180px] mt-0.5">
                    {user.email}
                  </p>
                  <div className="mt-2 hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-[#D6A34A] font-semibold tracking-wider uppercase">
                    <ShieldCheck className="w-3 h-3 text-[#F47B20]" />
                    <span>Member Account</span>
                  </div>
                </div>
              </div>

              {/* Navigation Items (Swiggy-style vertical list with smooth active indicator) */}
              <nav className="pt-4 flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-visible">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`relative w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer shrink-0 md:shrink ${
                        isActive
                          ? 'bg-[#F47B20]/15 text-white font-bold'
                          : 'text-zinc-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {/* Active Left Vertical Accent Indicator */}
                      {isActive && (
                        <motion.div
                          layoutId="activeNavIndicator"
                          className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#F47B20] rounded-r-md hidden md:block"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}

                      <div className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 transition-colors ${
                            isActive
                              ? item.id === 'favourites'
                                ? 'text-rose-400 fill-rose-400'
                                : 'text-[#F47B20]'
                              : 'text-zinc-400'
                          }`}
                        />
                        <span>{item.label}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.badge !== null && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums font-bold ${
                            isActive ? 'bg-[#F47B20]/30 text-white' : 'bg-white/10 text-zinc-300'
                          }`}>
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
              </nav>
            </div>

            {/* Bottom Sign Out Option */}
            <div className="pt-4 border-t border-white/10 mt-4 md:mt-auto">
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
              RIGHT PANEL: Dynamic Content Stage (3D Transitions)
              ========================================================================= */}
          <main
            className="flex-1 p-6 sm:p-8 lg:p-10 bg-[#121215] overflow-y-auto min-h-[550px] relative"
            style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
          >
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="tab-profile"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <Profile3DSection
                    user={user}
                    onSaveProfile={handleSaveProfile}
                    savingProfile={savingProfile}
                    profileSuccess={profileSuccess}
                    profileError={profileError}
                    onSavePassword={handleChangePassword}
                    savingPassword={savingPassword}
                    passwordSuccess={passwordSuccess}
                    passwordError={passwordError}
                    savedAddresses={savedAddresses}
                    onOpenMapModal={() => setIsMapModalOpen(true)}
                    onSelectLocation={(loc) => {
                      if (selectLocation) selectLocation(loc);
                    }}
                    currentLocation={currentLocation}
                  />
                </motion.div>
              )}

              {activeTab === 'favourites' && (
                <motion.div
                  key="tab-favourites"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <Wishlist3DCarousel
                    dishes={allWishlistDishes}
                    onAddToCart={handleAddToCartFromWishlist}
                    onToggleFavorite={toggleFavoriteItem}
                    isFavorite={(id) => favoriteItems.includes(id)}
                    getItemQuantityInCart={getItemQuantityInCart}
                  />
                </motion.div>
              )}

              {activeTab === 'orders' && (
                <motion.div
                  key="tab-orders"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <OrderHistoryTimeline
                    orders={orders}
                    loading={loadingOrders}
                    error={ordersError}
                    onViewInvoice={(ord) => setSelectedInvoiceOrder(ord)}
                    onReview={(ord) => setSelectedReviewOrder(ord)}
                    onReorder={handleReorder}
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

      {/* Invoice Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          isOpen={!!selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
          order={selectedInvoiceOrder}
        />
      )}

      {/* Review Modal */}
      {selectedReviewOrder && (
        <ReviewModal
          isOpen={!!selectedReviewOrder}
          onClose={() => setSelectedReviewOrder(null)}
          order={selectedReviewOrder}
          onSuccess={fetchOrders}
        />
      )}
    </CinematicSpotlight>
  );
};

export default UserDashboard;
