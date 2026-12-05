import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLocationContext } from '../context/LocationContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import FloatingCartBar from '../components/FloatingCartBar';
import RestaurantConflictModal from '../components/RestaurantConflictModal';
import AddToCartButton from '../components/cart/AddToCartButton';
import { getRestaurantAmbianceImage } from '../utils/restaurantImages';
import { FALLBACK_RESTAURANTS } from '../data/bengaluruRestaurants';
import {
  Star,
  Clock,
  MapPin,
  Bike,
  ArrowLeft,
  Search,
  Plus,
  Minus,
  AlertCircle,
  MessageSquare,
  Heart,
  Flag,
  CheckCircle,
  Image as ImageIcon,
  ThumbsUp,
  Share2,
  Utensils
} from 'lucide-react';

const RestaurantDetail = () => {
  const { id } = useParams();
  const { currentLocation } = useLocationContext();
  const { cartItems, addToCart, updateQuantity, restaurant: cartRestaurant } = useCart();
  const { isFavoriteItem, toggleFavoriteItem } = useFavorites();
  const { user } = useAuth();

  // Wishlist and Add to Cart options are strictly for customers
  const isPartnerOrAdmin = user && (
    user.role === 'ROLE_RESTAURANT' ||
    user.role === 'ROLE_DELIVERY' ||
    user.role === 'ROLE_ADMIN' ||
    user.role === 'RESTAURANT' ||
    user.role === 'DELIVERY' ||
    user.role === 'ADMIN'
  );
  const isCustomer = !isPartnerOrAdmin;

  const [restaurantData, setRestaurantData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'reviews'
  const [activeCategory, setActiveCategory] = useState('');
  const [menuSearch, setMenuSearch] = useState('');
  const [noteModalItem, setNoteModalItem] = useState(null);
  const [specialNote, setSpecialNote] = useState('');

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | '5' | '4' | 'photos'
  const [reportedIds, setReportedIds] = useState(new Set());
  const [reportingId, setReportingId] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState(null);

  useEffect(() => {
    fetchRestaurantDetail();
    fetchReviews();
  }, [id, currentLocation]);

  const fetchRestaurantDetail = async () => {
    setLoading(true);
    try {
      const params = {};
      if (currentLocation.latitude && currentLocation.longitude) {
        params.lat = currentLocation.latitude;
        params.lng = currentLocation.longitude;
      }
      const res = await api.get(`/restaurants/${id}`, { params });
      // Remove any category that has no menu food items
      const rawMenu = res.data.categorizedMenu || {};
      const cleanCategorizedMenu = {};
      Object.keys(rawMenu).forEach((k) => {
        if (rawMenu[k] && rawMenu[k].length > 0) {
          cleanCategorizedMenu[k] = rawMenu[k];
        }
      });

      setRestaurantData({
        ...res.data,
        categorizedMenu: cleanCategorizedMenu
      });

      const categories = Object.keys(cleanCategorizedMenu);
      if (categories.length > 0) {
        setActiveCategory(categories[0]);
      }
    } catch (err) {
      console.error('Failed to load restaurant details:', err);
      const fallback = FALLBACK_RESTAURANTS.find(
        (r) =>
          r.id === id ||
          r._id === id ||
          (r.name && r.name.toLowerCase() === id.toLowerCase()) ||
          (r.name && r.name.toLowerCase().replace(/\s+/g, '-').includes(id.toLowerCase()))
      );
      if (fallback) {
        const categorizedMenu = (fallback.menuItems || []).reduce((acc, item) => {
          const cat = item.category || 'Specialties';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(item);
          return acc;
        }, {});
        // Remove empty categories with no menu food items
        Object.keys(categorizedMenu).forEach((k) => {
          if (!categorizedMenu[k] || categorizedMenu[k].length === 0) {
            delete categorizedMenu[k];
          }
        });
        setRestaurantData({
          restaurant: fallback,
          categorizedMenu,
          allMenuItems: fallback.menuItems || []
        });
        const categories = Object.keys(categorizedMenu);
        if (categories.length > 0) setActiveCategory(categories[0]);
        setError('');
      } else {
        setError('Could not load restaurant menu. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const res = await api.get(`/reviews/restaurant/${id}`);
      setReviews(res.data || []);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleReportReview = async (reviewId) => {
    const reason = window.prompt('Please provide a reason for reporting this review (e.g. Spam, Abusive, Fake, Inappropriate):');
    if (!reason) return;
    setReportingId(reviewId);
    try {
      await api.post(`/reviews/${reviewId}/report`, null, {
        params: { reason }
      });
      setReportedIds((prev) => new Set([...prev, reviewId]));
      alert('Thank you. This review has been reported to our moderation team.');
    } catch (err) {
      console.error('Failed to report review:', err);
      alert('Failed to submit report. Please try again later.');
    } finally {
      setReportingId(null);
    }
  };

  const getItemQuantityInCart = (itemId) => {
    const found = cartItems.find((i) => i.itemId === itemId);
    return found ? found.quantity : 0;
  };

  const handleAddItem = (item, note = '') => {
    if (!restaurantData?.restaurant) return;
    addToCart(restaurantData.restaurant, item, note);
  };

  const openNoteModal = (item) => {
    const existing = cartItems.find((i) => i.itemId === item.id);
    setSpecialNote(existing?.specialInstructions || '');
    setNoteModalItem(item);
  };

  const saveNoteAndAdd = () => {
    if (noteModalItem) {
      handleAddItem(noteModalItem, specialNote);
      setNoteModalItem(null);
      setSpecialNote('');
    }
  };

  const restaurant = restaurantData?.restaurant;
  const categorizedMenu = restaurantData?.categorizedMenu;

  // Filter out any category that contains no menu food items (or 0 items matching current search)
  // MUST be called before early returns to conform to React Rules of Hooks
  const availableCategories = useMemo(() => {
    if (!categorizedMenu) return [];
    return Object.keys(categorizedMenu).filter((cat) => {
      const items = categorizedMenu[cat];
      if (!items || !Array.isArray(items) || items.length === 0) return false;
      if (!menuSearch.trim()) return true;
      const q = menuSearch.toLowerCase().trim();
      return items.some(
        (item) =>
          item.name?.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q))
      );
    });
  }, [categorizedMenu, menuSearch]);

  // Keep active category in sync with categories containing food items
  // MUST be called before early returns to conform to React Rules of Hooks
  useEffect(() => {
    if (availableCategories.length > 0) {
      if (activeCategory !== 'ALL' && !availableCategories.includes(activeCategory)) {
        setActiveCategory(availableCategories[0]);
      }
    } else {
      setActiveCategory('');
    }
  }, [availableCategories, activeCategory]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 pt-24 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F47B20]"></div>
        <p className="text-xs text-zinc-400 font-medium">Loading delicious menu...</p>
      </div>
    );
  }

  if (error || !restaurantData || !restaurant) {
    return (
      <div className="max-w-2xl mx-auto my-12 pt-24 p-8 text-center bg-[#141417] text-white rounded-2xl border border-white/10 shadow-sm space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-white">{error || 'Restaurant Not Found'}</h2>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F47B20] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#ea580c] transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 py-8 space-y-8 pb-32">
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#D6A34A] transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Restaurants
      </Link>

      {/* Restaurant Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-white/10 shadow-md">
        <div className="relative h-56 sm:h-72 w-full">
          <img
            src={restaurant.bannerImageUrl || getRestaurantAmbianceImage(restaurant)}
            alt={`${restaurant.name} Ambiance`}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/restaurants/meghana-foods.jpg';
            }}
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-6 sm:p-8">
            <div className="text-white space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-4xl font-black">{restaurant.name}</h1>
                {restaurant.isVegOnly && (
                  <span className="bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    🌱 Pure Veg
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-200 max-w-2xl">
                {restaurant.description}
              </p>
              <p className="text-xs text-brand-300 font-semibold">
                {restaurant.cuisineTypes?.join(' • ')}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Specs Bar */}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900/90 border-t border-gray-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-gray-700 dark:text-gray-300">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-1 rounded-xl shadow-xs">
              <Star className="w-4 h-4 fill-current" />
              <span className="font-bold">{restaurant.rating?.toFixed(1) || '4.5'}</span>
              <span className="text-emerald-100 text-[10px]">({restaurant.reviewCount || 200}+ ratings)</span>
            </div>

            {restaurant.open === false || restaurant.isOpen === false ? (
              <div className="flex items-center gap-1.5 bg-rose-600/90 text-white px-3 py-1 rounded-xl shadow-xs font-bold text-xs uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span>Store Closed (Offline)</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Clock className="w-4 h-4 text-brand-500" />
                <span>{restaurant.deliveryTimeMin || 30} mins delivery</span>
              </div>
            )}

            {restaurant.distanceKm != null && (
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <MapPin className="w-4 h-4 text-brand-500" />
                <span>{restaurant.distanceKm} km from you</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
              <Bike className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>₹{restaurant.deliveryFee || 35} delivery fee</span>
            </div>
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400">
            Address: <span className="text-gray-800 dark:text-gray-200">{restaurant.address}</span>
          </div>
        </div>
      </div>

      {/* Store Closed Warning Banner */}
      {(restaurant.open === false || restaurant.isOpen === false) && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">This Restaurant is Currently Unavailable</h3>
            <p className="text-xs text-rose-200/80 mt-1 leading-relaxed">
              The store is currently offline and not accepting orders. You can browse the food items, but cart and ordering features are temporarily paused until the restaurant opens.
            </p>
          </div>
        </div>
      )}

      {/* Main Tab Switcher: Menu vs Reviews */}
      <div className="flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-black transition ${
            activeTab === 'menu'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
              : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 border border-gray-100 dark:border-white/10'
          }`}
        >
          <span>🍽️</span> Menu ({Object.values(categorizedMenu || {}).reduce((acc, curr) => acc + (curr?.length || 0), 0)})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-black transition ${
            activeTab === 'reviews'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
              : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 border border-gray-100 dark:border-white/10'
          }`}
        >
          <span>⭐</span> Customer Reviews & Ratings ({reviews.length > 0 ? reviews.length : (restaurant.reviewCount || '200+')})
        </button>
      </div>

      {/* TAB 1: MENU */}
      {activeTab === 'menu' && (
        <div className="space-y-8">
          {/* Menu Categories Bar & Search */}
          <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-950/90 backdrop-blur p-4 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Category Pills - Only categories containing menu food items */}
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
              {availableCategories.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveCategory('ALL')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    activeCategory === 'ALL'
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  All Items
                </button>
              )}
              {availableCategories.map((cat) => {
                const itemsCount = (categorizedMenu[cat] || []).filter((item) => {
                  if (!menuSearch) return true;
                  const q = menuSearch.toLowerCase().trim();
                  return (
                    item.name?.toLowerCase().includes(q) ||
                    (item.description && item.description.toLowerCase().includes(q))
                  );
                }).length;

                // Remove category if no food items
                if (itemsCount === 0) return null;

                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                      activeCategory === cat
                        ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                        : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {cat} ({itemsCount})
                  </button>
                );
              })}
            </div>

            {/* Menu Search */}
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search inside menu..."
                className="w-full pl-9 pr-3 py-1.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Menu Items List by Category - Only renders categories with food items */}
          <div className="space-y-10">
            {availableCategories.length === 0 ? (
              <div className="py-16 text-center text-zinc-400 space-y-2">
                <p className="text-sm font-semibold">No food items found matching "{menuSearch}"</p>
                <button
                  type="button"
                  onClick={() => setMenuSearch('')}
                  className="text-xs font-bold text-brand-500 hover:underline"
                >
                  Clear search
                </button>
              </div>
            ) : (
              availableCategories
                .filter((cat) => !activeCategory || activeCategory === 'ALL' || activeCategory === cat)
                .map((category) => {
                  const items = (categorizedMenu[category] || []).filter((item) => {
                    if (!menuSearch) return true;
                    const q = menuSearch.toLowerCase().trim();
                    return (
                      item.name?.toLowerCase().includes(q) ||
                      (item.description && item.description.toLowerCase().includes(q))
                    );
                  });

                  if (!items || items.length === 0) return null;

                  return (
                    <section key={category} className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-white/10 pb-2">
                        <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">
                          {category}
                        </h2>
                      <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
                        ({items.length} items)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {items.map((item) => {
                        const quantity = getItemQuantityInCart(item.id);
                        const isSoldOut = item.isAvailable === false || item.available === false;
                        const isStoreClosed = restaurant.open === false || restaurant.isOpen === false;

                        return (
                          <div
                            key={item.id}
                            className={`bg-white dark:bg-slate-900/90 p-4 rounded-2xl border border-gray-100 dark:border-white/10 shadow-xs hover:shadow-md transition flex justify-between gap-4 ${
                              isSoldOut || isStoreClosed ? 'opacity-75' : ''
                            }`}
                          >
                            {/* Left: Food details */}
                            <div className="flex-1 space-y-1.5">
                              {/* Veg / Non-Veg Indicator & Sold Out Tag */}
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-4 h-4 border-2 flex items-center justify-center rounded-sm ${
                                    item.isVeg ? 'border-emerald-600' : 'border-red-600'
                                  }`}
                                >
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                                    }`}
                                  ></span>
                                </span>
                                {item.rating != null && item.rating > 0 && (
                                  <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded">
                                    <Star className="w-3 h-3 fill-amber-500" />
                                    {Number(item.rating).toFixed(1)}
                                    {item.reviewCount > 0 && (
                                      <span className="text-[10px] opacity-80">({item.reviewCount})</span>
                                    )}
                                  </span>
                                )}
                                {isSoldOut && (
                                  <span className="px-2 py-0.5 bg-rose-500/10 text-rose-500 border border-rose-500/30 rounded text-[10px] font-bold uppercase tracking-wider">
                                    Sold Out
                                  </span>
                                )}
                              </div>

                              <h3 className="font-bold text-gray-900 dark:text-white text-sm">{item.name}</h3>
                              <p className="text-xs font-black text-gray-800 dark:text-gray-200">₹{item.price}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>

                              {isCustomer && !isSoldOut && !isStoreClosed && (
                                <button
                                  type="button"
                                  onClick={() => openNoteModal(item)}
                                  className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-brand-500 font-medium transition pt-1"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                  {item.specialInstructions ? 'Edit cooking note' : 'Add cooking note'}
                                </button>
                              )}
                            </div>

                            {/* Right: Food Image & Add/Quantity Controls */}
                            <div className="relative w-28 h-28 flex-shrink-0 flex flex-col items-center">
                              {item.imageUrl && item.imageStatus !== 'MISSING' ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    const fallback = e.target.parentElement.querySelector('.item-placeholder');
                                    if (fallback) fallback.style.display = 'flex';
                                  }}
                                  className="w-full h-full object-cover rounded-xl"
                                  loading="lazy"
                                />
                              ) : null}
                              <div
                                className={`item-placeholder w-full h-full rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/10 flex flex-col items-center justify-center p-2 text-center ${
                                  item.imageUrl && item.imageStatus !== 'MISSING' ? 'hidden' : 'flex'
                                }`}
                              >
                                <Utensils className="w-5 h-5 text-[#D6A34A]/80 mb-1" />
                                <span className="text-[10px] font-semibold text-zinc-300 line-clamp-1 max-w-full">
                                  {item.category || 'FoodWala'}
                                </span>
                                <span className="text-[9px] text-[#F47B20] font-medium tracking-wider uppercase mt-0.5">
                                  {item.isVeg ? 'Veg' : 'Non-Veg'}
                                </span>
                              </div>

                              {/* Sold Out Overlay Badge on Food Image */}
                              {isSoldOut && (
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center rounded-xl z-10 pointer-events-none">
                                  <span className="px-2.5 py-1 bg-red-600/90 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider shadow">
                                    Sold Out
                                  </span>
                                </div>
                              )}

                              {/* Heart Wishlist Button - Only for Customers */}
                              {isCustomer && !isSoldOut && !isStoreClosed && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleFavoriteItem(item.id, item, restaurantData?.restaurant);
                                  }}
                                  className="absolute top-1.5 right-1.5 p-1.5 bg-white/95 dark:bg-slate-900/95 hover:bg-white dark:hover:bg-slate-900 backdrop-blur-md rounded-full shadow-md transition-all duration-200 transform hover:scale-115 active:scale-90 group z-10 border border-black/5 dark:border-white/10"
                                  title={isFavoriteItem(item.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                                  aria-label="Toggle wishlist"
                                >
                                  <Heart
                                    className={`w-3.5 h-3.5 transition-colors duration-200 ${
                                      isFavoriteItem(item.id)
                                        ? 'text-red-500 fill-red-500 animate-pulse-once'
                                        : 'text-gray-400 dark:text-gray-400 group-hover:text-red-500'
                                    }`}
                                  />
                                </button>
                              )}

                              {/* Add or Counter Button / Store Closed / Sold Out Indicator */}
                              <div className="absolute -bottom-3 z-10">
                                {isStoreClosed ? (
                                  <span className="px-3 py-1 bg-[#18181f] text-zinc-400 border border-zinc-700/40 rounded-xl text-[10px] font-bold uppercase tracking-wider shadow whitespace-nowrap">
                                    Store Closed
                                  </span>
                                ) : isSoldOut ? (
                                  <span className="px-3 py-1 bg-[#18181f] text-rose-400 border border-rose-500/40 rounded-xl text-[10px] font-bold uppercase tracking-wider shadow whitespace-nowrap">
                                    Sold Out
                                  </span>
                                ) : (
                                  isCustomer && (
                                    <AddToCartButton
                                      dish={item}
                                      restaurant={restaurantData?.restaurant}
                                      size="sm"
                                    />
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: REVIEWS & RATINGS */}
      {activeTab === 'reviews' && (
        <div className="space-y-8">
          {/* Reviews Rating Breakdown Header */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-white/10 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Overall Score */}
            <div className="text-center md:text-left space-y-2 border-b md:border-b-0 md:border-r border-gray-100 dark:border-white/10 pb-6 md:pb-0 md:pr-6">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <span className="text-5xl font-black text-gray-900 dark:text-white">
                  {restaurant.rating?.toFixed(1) || '4.5'}
                </span>
                <div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Overall Rating</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Based on {reviews.length > 0 ? reviews.length : (restaurant.reviewCount || 240)} verified customer reviews
              </p>
            </div>

            {/* Star Distribution Bars */}
            <div className="space-y-2 border-b md:border-b-0 md:border-r border-gray-100 dark:border-white/10 pb-6 md:pb-0 md:pr-6">
              {[
                { stars: 5, pct: 72 },
                { stars: 4, pct: 20 },
                { stars: 3, pct: 5 },
                { stars: 2, pct: 2 },
                { stars: 1, pct: 1 },
              ].map((row) => (
                <div key={row.stars} className="flex items-center gap-2 text-xs">
                  <span className="w-6 font-bold text-gray-600 dark:text-gray-400 flex items-center gap-0.5">
                    {row.stars} <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  </span>
                  <div className="flex-1 h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-medium text-gray-400 dark:text-gray-500">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>

            {/* Sub-rating Highlights */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                Experience Highlights
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">Taste & Authenticity</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">4.8 / 5</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">Speed & Delivery Partner</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">4.9 / 5</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">Packaging & Hygiene</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">4.7 / 5</span>
                </div>
              </div>
            </div>
          </div>

          {/* Review Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: `All Reviews (${reviews.length})` },
              { id: '5', label: '⭐ 5 Stars' },
              { id: '4', label: '⭐ 4 Stars' },
              { id: 'photos', label: '📸 With Photos' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  reviewFilter === f.id
                    ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                    : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 border border-gray-100 dark:border-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="py-12 text-center text-xs text-gray-400">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 text-center border border-gray-100 dark:border-white/10 space-y-2">
              <Star className="w-8 h-8 text-amber-400 mx-auto" />
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">No reviews yet</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Be the first to order and leave a review for {restaurant.name}!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews
                .filter((r) => {
                  if (reviewFilter === '5') return r.rating === 5;
                  if (reviewFilter === '4') return r.rating === 4;
                  if (reviewFilter === 'photos') return r.foodPhotos && r.foodPhotos.length > 0;
                  return true;
                })
                .map((rev) => {
                  const isReported = rev.reported || reportedIds.has(rev.id);
                  const formattedDate = rev.createdAt
                    ? new Date(rev.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })
                    : 'Recent';

                  return (
                    <div
                      key={rev.id}
                      className="bg-white dark:bg-slate-900/90 rounded-2xl p-5 border border-gray-100 dark:border-white/10 shadow-xs space-y-3"
                    >
                      {/* Customer Info & Star */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-amber-400 text-white font-black text-sm flex items-center justify-center shadow-xs">
                            {rev.customerName ? rev.customerName.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-gray-900 dark:text-white">
                                {rev.customerName || 'Foodie Customer'}
                              </span>
                              <span className="flex items-center gap-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full font-bold">
                                <CheckCircle className="w-3 h-3" /> Verified Order
                              </span>
                            </div>
                            <span className="text-[11px] text-gray-400 dark:text-gray-500">{formattedDate}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-emerald-600 text-white px-2.5 py-1 rounded-xl text-xs font-black">
                            <Star className="w-3 h-3 fill-current" />
                            {rev.rating}.0
                          </div>
                          {rev.deliveryRating && (
                            <div className="hidden sm:flex items-center gap-1 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-xl text-[10px] font-bold">
                              <Bike className="w-3 h-3" /> Partner: {rev.deliveryRating}/5
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Comment text */}
                      <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-normal">
                        {rev.comment}
                      </p>

                      {/* Item Ratings Tags */}
                      {rev.itemRatings && Object.keys(rev.itemRatings).length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mr-1">Dishes rated:</span>
                          {Object.entries(rev.itemRatings).map(([itemName, itemRating]) => (
                            <span
                              key={itemName}
                              className="inline-flex items-center gap-1 text-[10px] bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-md font-semibold"
                            >
                              {itemName}
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                              {itemRating}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Attached Food Photos */}
                      {rev.foodPhotos && rev.foodPhotos.length > 0 && (
                        <div className="flex items-center gap-2 pt-2 overflow-x-auto">
                          {rev.foodPhotos.map((photo, pIdx) => (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => setPreviewPhoto(photo)}
                              className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 group flex-shrink-0"
                            >
                              <img
                                src={photo}
                                alt="Food uploaded by customer"
                                className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                              />
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                <Search className="w-4 h-4 text-white" />
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Bottom row: Helpful count & Report button */}
                      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/10 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer">
                          <ThumbsUp className="w-3.5 h-3.5" /> Helpful
                        </span>

                        <button
                          type="button"
                          onClick={() => handleReportReview(rev.id)}
                          disabled={isReported || reportingId === rev.id}
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold transition ${
                            isReported
                              ? 'text-red-400 cursor-not-allowed'
                              : 'text-gray-400 hover:text-red-500'
                          }`}
                        >
                          <Flag className="w-3 h-3" />
                          {isReported ? 'Reported for Moderation' : 'Report Review'}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {previewPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative max-w-2xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl p-2">
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/60 text-white hover:bg-black rounded-full transition"
            >
              ✕
            </button>
            <img
              src={previewPhoto}
              alt="Customer food preview"
              className="w-full h-auto max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}

      {/* Special Instruction Modal */}
      {noteModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-gray-900">
              Cooking instructions for <span className="text-brand-600">{noteModalItem.name}</span>
            </h3>
            <textarea
              rows={3}
              value={specialNote}
              onChange={(e) => setSpecialNote(e.target.value)}
              placeholder="e.g. Extra spicy, less oil, no onion, etc."
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNoteModalItem(null)}
                className="flex-1 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveNoteAndAdd}
                className="flex-1 py-2 text-xs font-bold bg-brand-500 text-white rounded-xl hover:bg-brand-600"
              >
                Save & Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conflict Modal when switching restaurants - Customers Only */}
      {isCustomer && <RestaurantConflictModal />}

      {/* Bottom Floating Bar when cart has items - Customers Only */}
      {isCustomer && <FloatingCartBar />}
    </div>
  );
};

export default RestaurantDetail;
