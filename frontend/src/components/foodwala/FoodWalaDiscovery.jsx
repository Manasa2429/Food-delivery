import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Clock,
  Bike,
  Search,
  Sparkles,
  MapPin,
  ArrowRight,
  Filter
} from 'lucide-react';
import { getRestaurantAmbianceImage } from '../../utils/restaurantImages';

const CATEGORIES = [
  'All',
  'Biryani',
  'Burgers',
  'Pizzas',
  'South Indian',
  'Snacks',
  'Desserts',
  'Beverages',
  'North Indian'
];

export default function FoodWalaDiscovery({
  restaurants = [],
  loading = false,
  selectedCategory = null,
  onSelectCategory
}) {
  const [activeCategory, setActiveCategory] = useState(selectedCategory || 'All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (selectedCategory) {
      setActiveCategory(selectedCategory);
    }
  }, [selectedCategory]);

  // Remove any category containing no menu food items or restaurants
  const availableCategories = CATEGORIES.filter((cat) => {
    if (cat === 'All') return true;
    const q = cat.toLowerCase();
    return restaurants.some((r) =>
      r.cuisineTypes?.some((c) => c.toLowerCase().includes(q)) ||
      r.menuItems?.some((m) => m.category?.toLowerCase().includes(q) || m.name?.toLowerCase().includes(q))
    );
  });

  // Filter restaurants from live MongoDB Atlas backend
  const filteredRestaurants = restaurants.filter((r) => {
    // 1. Search text filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.name?.toLowerCase().includes(q);
      const matchCuisine = r.cuisineTypes?.some((c) => c.toLowerCase().includes(q));
      const matchAddress = r.address?.toLowerCase().includes(q);
      if (!matchName && !matchCuisine && !matchAddress) return false;
    }

    // 2. Category filter
    if (activeCategory && activeCategory !== 'All') {
      const matchCat = r.cuisineTypes?.some((c) =>
        c.toLowerCase().includes(activeCategory.toLowerCase())
      );
      if (!matchCat) return false;
    }

    return true;
  });

  return (
    <section id="restaurants-section" className="py-20 bg-[#0B0B0B] text-white border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D6A34A]/10 border border-[#D6A34A]/20 text-[#D6A34A] text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="font-semibold tracking-widest uppercase text-[10px]">Curated Kitchens</span>
            </div>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight">
              FIND YOUR NEXT FAVOURITE.
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base mt-2 font-sans max-w-xl">
              From historic heritage institutions to contemporary culinary ateliers, delivered hot to your doorstep.
            </p>
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurants, cuisines..."
              className="w-full pl-11 pr-4 py-3 bg-[#151515] rounded-2xl border border-white/10 text-xs font-semibold text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#D6A34A] transition shadow-inner"
            />
          </div>
        </div>

        {/* Category Filter Pills - Only categories containing food items */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {availableCategories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  if (onSelectCategory) onSelectCategory(cat === 'All' ? null : cat);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white shadow-lg shadow-[#D6A34A]/20 scale-105'
                    : 'bg-[#151515] text-zinc-400 hover:text-white hover:bg-white/5 border border-white/5'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Live Restaurant Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-12 h-12 border-4 border-[#D6A34A] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">Loading verified kitchens...</p>
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="bg-[#151515] rounded-3xl p-16 text-center border border-white/10">
            <p className="text-base font-normal text-zinc-300">No restaurants match your search criteria.</p>
            <button
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 px-6 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#D6A34A]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant, rIdx) => {
              const resId = restaurant.id || restaurant._id || rIdx;
              const imageSrc = getRestaurantAmbianceImage(restaurant);
              const isClosed = restaurant.open === false || restaurant.isOpen === false;

              return (
                <div
                  key={resId}
                  className={`group bg-[#151515] rounded-3xl overflow-hidden border transition-all duration-300 hover:shadow-2xl hover:shadow-black/80 flex flex-col justify-between ${
                    isClosed
                      ? 'border-rose-900/30 opacity-75'
                      : 'border-white/10 hover:border-[#D6A34A]/40'
                  }`}
                >
                  <div>
                    {/* Restaurant Ambiance / Storefront Photo */}
                    <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
                      <img
                        src={imageSrc}
                        alt={restaurant.name}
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

                      {/* Rating Badge */}
                      <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 flex items-center gap-1.5 shadow-md">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        <span className="text-xs font-bold text-white tabular-nums">
                          {restaurant.rating?.toFixed(1) || '4.5'}
                        </span>
                      </div>

                      {/* Veg / Pure Veg / Unavailable Tag */}
                      {isClosed ? (
                        <div className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-xl bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider">
                          Unavailable
                        </div>
                      ) : restaurant.isVegOnly ? (
                        <div className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-xl bg-emerald-950/80 backdrop-blur-md border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                          Pure Veg
                        </div>
                      ) : null}
                    </div>

                    {/* Restaurant Info */}
                    <div className="p-5 space-y-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xl font-semibold text-white tracking-tight group-hover:text-[#D6A34A] transition-colors">
                            {restaurant.name}
                          </h3>
                          {isClosed && (
                            <span className="px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold uppercase tracking-wider shrink-0">
                              Closed
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-1 mt-1 font-normal">
                          {restaurant.cuisineTypes?.join(', ') || 'Multi-cuisine, Street Food'}
                        </p>
                      </div>

                      {/* Address / Location */}
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <MapPin className="w-3.5 h-3.5 text-[#D6A34A] flex-shrink-0" />
                        <span className="truncate">{restaurant.address || 'Bengaluru Central'}</span>
                      </div>

                      {/* Metadata Row: Delivery time & fee */}
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-400 font-medium tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span>{restaurant.deliveryTimeMin || 30} mins</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Bike className="w-3.5 h-3.5 text-[#F47B20]" />
                          <span>₹{restaurant.deliveryFee?.toFixed(0) || 35} Delivery</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* View Menu CTA Button */}
                  <div className="p-5 pt-0">
                    <Link
                      to={`/restaurants/${resId}`}
                      className={`w-full py-3 rounded-2xl text-xs font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-md ${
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
                        <>
                          <span>View Menu</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
