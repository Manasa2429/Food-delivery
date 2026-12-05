import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Clock,
  Bike,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  Filter
} from 'lucide-react';
import { getRestaurantFoodImage } from '../../utils/restaurantImages';

const RESTAURANT_CATEGORIES = [
  'All',
  'Pure Veg',
  'Fast Delivery',
  'Rating 4.5+',
  'Biryani',
  'Dosas',
  'Burgers',
  'Pizza',
  'Pastas',
  'Breakfast',
  'Starters',
  'Main Course',
  'Desserts'
];

export default function TopRestaurantsSlider({
  restaurants = [],
  loading = false,
  selectedCategory = null,
  onSelectCategory
}) {
  const [activeFilter, setActiveFilter] = useState(selectedCategory || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    setActiveFilter(selectedCategory || 'All');
  }, [selectedCategory]);

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const matchesCategoryOrCuisine = (itemStr, queryStr) => {
    if (!itemStr || !queryStr) return false;
    const item = String(itemStr).toLowerCase().trim();
    const query = String(queryStr).toLowerCase().trim();
    return item === query || item.includes(query) || query.includes(item);
  };

  const handleCategoryClick = (cat) => {
    setActiveFilter(cat);
    if (onSelectCategory) {
      onSelectCategory(cat === 'All' ? null : cat);
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  // Categories derived from restaurant menu dish types
  const allCategoryCandidates = Array.from(
    new Set([
      ...RESTAURANT_CATEGORIES,
      ...restaurants.flatMap((r) => r.menuCategories || []).map((m) => String(m).trim()).filter(Boolean)
    ])
  );

  const availableCategories = allCategoryCandidates.filter((pill) => {
    if (!pill) return false;
    if (pill === 'All') return true;
    if (pill === 'Pure Veg') return restaurants.some((r) => r.isVegOnly);
    if (pill === 'Fast Delivery') return restaurants.some((r) => r.deliveryTimeMin <= 30);
    if (pill === 'Rating 4.5+') return restaurants.some((r) => r.rating >= 4.5);
    return restaurants.some((r) =>
      r.menuCategories?.some((m) => matchesCategoryOrCuisine(m, pill)) ||
      r.cuisineTypes?.some((c) => matchesCategoryOrCuisine(c, pill)) ||
      r.menuItems?.some((m) => matchesCategoryOrCuisine(m.category, pill) || matchesCategoryOrCuisine(m.name, pill))
    );
  });

  // Filter restaurants based on active category pill and search query
  const filteredRestaurants = restaurants.filter((r) => {
    // 1. Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = r.name?.toLowerCase().includes(q);
      const matchMenuCat = r.menuCategories?.some((m) => matchesCategoryOrCuisine(m, q));
      const matchCuisine = r.cuisineTypes?.some((c) => matchesCategoryOrCuisine(c, q));
      const matchAddress = r.address?.toLowerCase().includes(q);
      if (!matchName && !matchMenuCat && !matchCuisine && !matchAddress) return false;
    }

    // 2. Active filter pill
    if (activeFilter === 'Pure Veg') {
      if (!r.isVegOnly) return false;
    } else if (activeFilter === 'Fast Delivery') {
      if (typeof r.deliveryTimeMin !== 'number' || r.deliveryTimeMin > 30) return false;
    } else if (activeFilter === 'Rating 4.5+') {
      if (typeof r.rating !== 'number' || r.rating < 4.5) return false;
    } else if (activeFilter && activeFilter !== 'All') {
      const matchCat =
        r.menuCategories?.some((m) => matchesCategoryOrCuisine(m, activeFilter)) ||
        r.cuisineTypes?.some((c) => matchesCategoryOrCuisine(c, activeFilter));
      if (!matchCat) return false;
    }

    return true;
  });

  return (
    <section id="restaurants-section" className="py-16 sm:py-24 bg-[#0B0B0B] text-white border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Left & Right Arrow Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Top restaurant chains in Bangalore
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm mt-1.5 font-normal">
              Discover Bengaluru's most celebrated heritage kitchens & trending culinary ateliers.
            </p>
          </div>

          {/* Left and Right Navigation Arrow Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              className="w-10 h-10 rounded-full bg-zinc-900/90 hover:bg-[#F47B20] active:scale-95 border border-white/10 text-white flex items-center justify-center transition-all shadow-md group"
              title="Previous restaurants"
              aria-label="Previous restaurants"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              className="w-10 h-10 rounded-full bg-zinc-900/90 hover:bg-[#F47B20] active:scale-95 border border-white/10 text-white flex items-center justify-center transition-all shadow-md group"
              title="Next restaurants"
              aria-label="Next restaurants"
            >
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Filter Pills and Quick Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          {/* Quick Filter Pills - Only categories containing food items or restaurants */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {availableCategories.map((cat) => {
              const isActive = (activeFilter || 'All').toLowerCase().trim() === (cat || '').toLowerCase().trim();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all duration-200 flex-shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white shadow-md shadow-[#F47B20]/25'
                      : 'bg-[#151515] hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72 flex-shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-3 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant or dish..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#151515] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
            />
          </div>
        </div>

        {/* HORIZONTALLY SCROLLABLE RESTAURANTS CAROUSEL WITH ARROWS */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-6 overflow-x-auto no-scrollbar scroll-smooth py-2 snap-x"
        >
          {restaurants.length === 0 ? (
            <div className="w-full py-16 px-4 text-center rounded-2xl bg-[#141417] border border-white/5 space-y-2">
              <p className="text-sm text-zinc-400 font-sans">No restaurants registered in database yet.</p>
              <p className="text-xs text-zinc-500">
                Newly approved restaurant kitchens will appear here dynamically as partners onboard.
              </p>
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="w-full py-16 text-center text-zinc-500 space-y-2">
              <p className="text-sm font-sans">No restaurants found matching your selection.</p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                  if (onSelectCategory) onSelectCategory(null);
                  if (scrollContainerRef.current) {
                    scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                  }
                }}
                className="text-xs font-bold text-[#F47B20] underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredRestaurants.map((restaurant, idx) => {
              const resId = restaurant.id || restaurant._id || idx;
              const imageSrc = getRestaurantFoodImage(restaurant, searchQuery || activeFilter, idx);
              const isClosed = restaurant.open === false || restaurant.isOpen === false;

              return (
                <div
                  key={`${resId}-${idx}`}
                  className={`w-[280px] sm:w-[320px] flex-shrink-0 snap-start bg-[#151515] rounded-3xl overflow-hidden border transition-all duration-300 hover:shadow-2xl hover:shadow-black/80 flex flex-col justify-between group ${
                    isClosed
                      ? 'border-rose-900/30 opacity-75'
                      : 'border-white/10 hover:border-[#F47B20]/50'
                  }`}
                >
                  <div>
                    {/* Food Photo for this specific item/restaurant */}
                    <div className="relative h-44 w-full overflow-hidden bg-zinc-900">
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

                      {/* Promoted / Offer / Unavailable Badge */}
                      <div
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded-xl text-white text-[10px] font-bold uppercase tracking-wider shadow-md ${
                          isClosed ? 'bg-rose-600' : 'bg-[#F47B20]'
                        }`}
                      >
                        {isClosed ? 'Unavailable' : restaurant.isVegOnly ? 'Pure Veg' : '50% OFF UPTO ₹100'}
                      </div>

                      {/* Particular Item Special Badge / Dish Match */}
                      {!isClosed && (restaurant.matchedItemName || searchQuery || (activeFilter !== 'All' && !['Pure Veg', 'Rating 4.5+', 'Fast Delivery'].includes(activeFilter))) && (
                        <div className="absolute top-3 right-3 max-w-[140px] truncate px-2.5 py-1 rounded-xl bg-black/85 backdrop-blur-md border border-[#D6A34A]/40 text-[#D6A34A] text-[10px] font-bold uppercase tracking-wider shadow-md">
                          {restaurant.matchedItemName ? `Serves: ${restaurant.matchedItemName}` : (searchQuery || activeFilter)}
                        </div>
                      )}

                      {/* Rating & Delivery Time Pill */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-bold text-white">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/80 backdrop-blur-md border border-white/15">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="tabular-nums">{restaurant.rating?.toFixed(1) || '4.5'}</span>
                          <span className="text-zinc-400">•</span>
                          <span className="text-zinc-200 tabular-nums">{restaurant.deliveryTimeMin || 30} mins</span>
                        </div>
                      </div>
                    </div>

                    {/* Restaurant Information */}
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

                      <p className="text-xs text-zinc-400 line-clamp-1 font-normal">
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
                        <span>View Menu</span>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
