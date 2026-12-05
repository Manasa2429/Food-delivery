import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLocationContext } from '../context/LocationContext';
import { FALLBACK_RESTAURANTS } from '../data/bengaluruRestaurants';
import { getRestaurantFoodImage } from '../utils/restaurantImages';
import FoodWalaFooter from '../components/foodwala/FoodWalaFooter';
import FloatingCartBar from '../components/FloatingCartBar';
import RestaurantConflictModal from '../components/RestaurantConflictModal';
import {
  Star,
  Clock,
  MapPin,
  ArrowLeft,
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  Utensils
} from 'lucide-react';

const CUISINE_PILLS = [
  'All',
  'Pure Veg',
  'Rating 4.5+',
  'Fast Delivery',
  'Biryani',
  'South Indian',
  'North Indian',
  'Burgers',
  'Pizzas',
  'Chinese',
  'Desserts',
  'Beverages',
  'Snacks'
];

export default function RestaurantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentLocation } = useLocationContext();

  const initialFood = searchParams.get('food') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialCuisine = searchParams.get('cuisine') || '';

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState(initialCategory || initialCuisine || 'All');
  const [searchQuery, setSearchQuery] = useState(initialFood || '');

  useEffect(() => {
    fetchRestaurants();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentLocation]);

  useEffect(() => {
    const food = searchParams.get('food');
    const cat = searchParams.get('category');
    const cui = searchParams.get('cuisine');

    if (food) {
      setSearchQuery(food);
    }
    if (cat || cui) {
      setActiveFilter(cat || cui);
    }
  }, [searchParams]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const params = {};
      if (currentLocation.latitude && currentLocation.longitude) {
        params.lat = currentLocation.latitude;
        params.lng = currentLocation.longitude;
      }
      const res = await api.get('/restaurants', { params });
      setRestaurants(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.warn('Backend unavailable:', err.message);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePillClick = (pill) => {
    setActiveFilter(pill);
    setSearchQuery('');
    const newParams = new URLSearchParams();
    if (pill !== 'All') {
      newParams.set('category', pill);
    }
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setActiveFilter('All');
    setSearchQuery('');
    setSearchParams({});
  };

  // Deduplicate restaurants by name/id to strictly guarantee single instance per restaurant
  const uniqueRestaurants = useMemo(() => {
    const seen = new Set();
    return restaurants.filter((r) => {
      const nameKey = (r.name || r.id || '').toLowerCase().trim();
      if (seen.has(nameKey)) return false;
      seen.add(nameKey);
      return true;
    });
  }, [restaurants]);

  // Remove any category containing no restaurants or menu food items
  const availableCuisinePills = useMemo(() => {
    const allCandidates = Array.from(
      new Set([
        ...CUISINE_PILLS,
        ...uniqueRestaurants.flatMap((r) => r.menuCategories || []).filter(Boolean),
        ...uniqueRestaurants.flatMap((r) => r.cuisineTypes || []).filter(Boolean)
      ])
    );

    return allCandidates.filter((pill) => {
      if (pill === 'All') return true;
      if (pill === 'Pure Veg') return uniqueRestaurants.some((r) => r.isVegOnly);
      if (pill === 'Rating 4.5+') return uniqueRestaurants.some((r) => typeof r.rating === 'number' && r.rating >= 4.5);
      if (pill === 'Fast Delivery') return uniqueRestaurants.some((r) => typeof r.deliveryTimeMin === 'number' && r.deliveryTimeMin <= 30);

      const q = pill.toLowerCase().trim();
      return uniqueRestaurants.some((r) => {
        const matchCuisine = r.cuisineTypes?.some((c) => {
          const cLower = c.toLowerCase().trim();
          return cLower === q || cLower.includes(q) || q.includes(cLower);
        });
        const matchMenuCat = r.menuCategories?.some((mc) => {
          const mcLower = mc.toLowerCase().trim();
          return mcLower === q || mcLower.includes(q) || q.includes(mcLower);
        });
        const matchMenuItem = r.menuItems?.some((m) =>
          m.category?.toLowerCase().includes(q) || m.name?.toLowerCase().includes(q)
        );
        return matchCuisine || matchMenuCat || matchMenuItem;
      });
    });
  }, [uniqueRestaurants]);

  // Comprehensive multi-factor filtering:
  const filteredRestaurants = uniqueRestaurants.filter((r) => {
    // 1. Text Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = r.name?.toLowerCase().includes(q);
      const matchCuisine = r.cuisineTypes?.some((c) => {
        const cLower = c.toLowerCase().trim();
        return cLower.includes(q) || q.includes(cLower);
      });
      const matchMenuCategory = r.menuCategories?.some((m) => {
        const mLower = m.toLowerCase().trim();
        return mLower.includes(q) || q.includes(mLower);
      });
      const matchAddress = r.address?.toLowerCase().includes(q);
      const matchMenuItem = r.menuItems?.some((m) =>
        m.name?.toLowerCase().includes(q) || m.category?.toLowerCase().includes(q)
      );

      // Category fallback mapping for dishes
      let matchCategoryFallback = false;
      if (['dosa', 'dosas', 'idli', 'poori', 'pongal', 'appam', 'paniyaram'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('south indian')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('dosa') || mc.toLowerCase().includes('breakfast'));
      } else if (['shake', 'juice', 'coffee', 'hot chocolate'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('beverage') || c.toLowerCase().includes('cafe')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('beverage') || mc.toLowerCase().includes('shake') || mc.toLowerCase().includes('coffee'));
      } else if (['cake', 'dessert', 'desserts', 'sweet', 'sweets'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('dessert') || c.toLowerCase().includes('bakery') || c.toLowerCase().includes('sweet')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('dessert') || mc.toLowerCase().includes('sweet') || mc.toLowerCase().includes('bakery'));
      } else if (['burger', 'burgers'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('burger') || c.toLowerCase().includes('fast food') || c.toLowerCase().includes('american')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('burger'));
      } else if (['pizza', 'pizzas'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('pizza') || c.toLowerCase().includes('italian')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('pizza'));
      } else if (['pasta', 'pastas'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('pasta') || c.toLowerCase().includes('italian')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('pasta'));
      } else if (['noodle', 'noodles', 'chinese'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('chinese') || c.toLowerCase().includes('asian')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('chinese'));
      } else if (['kebab', 'kebabs', 'tandoori'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('kebab') || c.toLowerCase().includes('mughlai') || c.toLowerCase().includes('tandoori')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('tandoori') || mc.toLowerCase().includes('kebab') || mc.toLowerCase().includes('starter'));
      } else if (['starter', 'starters', 'appetizer', 'appetizers'].some(k => q.includes(k))) {
        matchCategoryFallback = r.menuCategories?.some((mc) => mc.toLowerCase().includes('starter'));
      } else if (['main course', 'maincourse', 'curry', 'curries'].some(k => q.includes(k))) {
        matchCategoryFallback = r.menuCategories?.some((mc) => mc.toLowerCase().includes('main course'));
      } else if (['biryani', 'biryanis'].some(k => q.includes(k))) {
        matchCategoryFallback = r.cuisineTypes?.some((c) => c.toLowerCase().includes('biryani')) ||
                                r.menuCategories?.some((mc) => mc.toLowerCase().includes('biryani'));
      }

      if (!matchName && !matchCuisine && !matchMenuCategory && !matchAddress && !matchMenuItem && !matchCategoryFallback) {
        return false;
      }
    }

    // 2. Category / Trait Filter Pill
    if (activeFilter === 'Pure Veg') {
      if (!r.isVegOnly) return false;
    } else if (activeFilter === 'Rating 4.5+') {
      if (typeof r.rating !== 'number' || r.rating < 4.5) return false;
    } else if (activeFilter === 'Fast Delivery') {
      if (typeof r.deliveryTimeMin !== 'number' || r.deliveryTimeMin > 30) return false;
    } else if (activeFilter !== 'All') {
      const filterLower = activeFilter.toLowerCase().trim();
      const matchCuisine = r.cuisineTypes?.some((c) => {
        const cLower = c.toLowerCase().trim();
        return cLower.includes(filterLower) || filterLower.includes(cLower);
      });
      const matchMenuCategory = r.menuCategories?.some((m) => {
        const mLower = m.toLowerCase().trim();
        return mLower.includes(filterLower) || filterLower.includes(mLower);
      });
      const matchName = r.name?.toLowerCase().includes(filterLower);
      const matchMenuItem = r.menuItems?.some((m) =>
        m.name?.toLowerCase().includes(filterLower) || m.category?.toLowerCase().includes(filterLower)
      );
      if (!matchCuisine && !matchMenuCategory && !matchName && !matchMenuItem) return false;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-16 selection:bg-[#D6A34A] selection:text-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-white/10">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#F47B20] transition-colors mb-3 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Home</span>
            </Link>

            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {searchQuery
                ? `Restaurants serving "${searchQuery}"`
                : activeFilter !== 'All'
                ? `${activeFilter} Restaurants in Bangalore`
                : 'All Restaurants in Bangalore'}
            </h1>
            <p className="text-sm text-zinc-400 mt-2 font-sans">
              Showing {filteredRestaurants.length} verified culinary destination{filteredRestaurants.length === 1 ? '' : 's'} across Bengaluru.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant, cuisine, dish..."
              className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#151515] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 text-zinc-400 hover:text-white"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Restaurant Cards Grid */}
        <div className="pt-8">
        {filteredRestaurants.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center mx-auto text-zinc-500">
              <Utensils className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">No restaurants found</h3>
            <p className="text-zinc-400 text-sm max-w-md mx-auto">
              We couldn't find any restaurants matching your selection. Try clearing your filters or searching for something else.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold shadow-md hover:brightness-110 transition"
            >
              View All Bengaluru Restaurants
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredRestaurants.map((restaurant, idx) => {
              const resId = restaurant.id || restaurant._id || idx;
              const imageSrc = getRestaurantFoodImage(restaurant, searchQuery || activeFilter, idx);
              const isClosed = restaurant.open === false || restaurant.isOpen === false;

              return (
                <div
                  key={`${resId}-${idx}`}
                  className={`bg-[#151515] rounded-3xl overflow-hidden border transition-all duration-300 hover:shadow-2xl hover:shadow-black/80 flex flex-col justify-between group ${
                    isClosed
                      ? 'border-rose-900/30 opacity-75'
                      : 'border-white/10 hover:border-[#F47B20]/50'
                  }`}
                >
                  <div>
                    {/* Food Photo for this specific item/restaurant */}
                    <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
                      <img
                        src={imageSrc}
                        alt={restaurant.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = restaurant.bannerImageUrl || '/images/restaurants/meghana-foods.jpg';
                        }}
                        className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                          isClosed ? 'grayscale-[0.3]' : ''
                        }`}
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-transparent to-transparent pointer-events-none" />

                      {/* Store Unavailable Overlay */}
                      {isClosed && (
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center z-10 pointer-events-none p-3 text-center">
                          <span className="px-3 py-1 bg-rose-600/90 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                            Currently Unavailable
                          </span>
                          <span className="text-[10px] text-zinc-300 font-medium mt-1">
                            Store Closed • Not taking orders
                          </span>
                        </div>
                      )}

                      {/* Offer / Veg / Unavailable Badge */}
                      <div
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded-xl text-white text-[10px] font-bold uppercase tracking-wider shadow-md ${
                          isClosed ? 'bg-rose-600' : 'bg-[#F47B20]'
                        }`}
                      >
                        {isClosed ? 'Unavailable' : restaurant.isVegOnly ? 'Pure Veg' : '50% OFF UPTO ₹100'}
                      </div>

                      {/* Particular Item Special Badge */}
                      {!isClosed && (searchQuery || (activeFilter !== 'All' && !['Pure Veg', 'Rating 4.5+', 'Fast Delivery'].includes(activeFilter))) && (
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-black/85 backdrop-blur-md border border-[#D6A34A]/40 text-[#D6A34A] text-[10px] font-bold uppercase tracking-wider shadow-md">
                          {searchQuery || activeFilter}
                        </div>
                      )}

                      {/* Rating & Delivery Time Pill */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-bold text-white">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/80 backdrop-blur-md border border-white/15">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{restaurant.rating?.toFixed(1) || '4.5'}</span>
                          <span className="text-zinc-400">•</span>
                          <span className="text-zinc-200">{restaurant.deliveryTimeMin || 30} mins</span>
                        </div>
                      </div>
                    </div>

                    {/* Restaurant Info */}
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-semibold text-white tracking-tight group-hover:text-[#F47B20] transition-colors truncate">
                          {restaurant.name}
                        </h3>
                        {isClosed && (
                          <span className="px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold uppercase tracking-wider shrink-0">
                            Closed
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-400 line-clamp-1 font-sans">
                        {restaurant.menuCategories && restaurant.menuCategories.length > 0
                          ? restaurant.menuCategories.join(' • ')
                          : (restaurant.cuisineTypes?.join(' • ') || 'Multi-cuisine, Street Food')}
                      </p>

                      <div className="flex items-center gap-1.5 text-xs text-zinc-400 truncate pt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#F47B20] flex-shrink-0" />
                        <span className="truncate">{restaurant.address || 'Bengaluru Central'}</span>
                      </div>
                    </div>
                  </div>

                  {/* View Menu CTA Button */}
                  <div className="p-5 pt-0">
                    <Link
                      to={`/restaurants/${resId}`}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-md ${
                        isClosed
                          ? 'bg-zinc-800/80 border border-rose-500/30 text-rose-300 hover:bg-zinc-800'
                          : 'bg-white/5 hover:bg-gradient-to-r hover:from-[#D6A34A] hover:to-[#F47B20] text-white'
                      }`}
                    >
                      {isClosed ? (
                        <>
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          <span>Currently Unavailable</span>
                        </>
                      ) : (
                        <span>View Menu & Order</span>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </div>
      </div>

      {/* Floating Bottom Cart Bar & Multi-Restaurant Conflict Modal */}
      <FloatingCartBar />
      <RestaurantConflictModal />

      {/* Footer */}
      <div className="mt-20">
        <FoodWalaFooter />
      </div>
    </div>
  );
}
