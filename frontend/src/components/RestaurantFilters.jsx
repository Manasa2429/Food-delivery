import React from 'react';
import { Search, Star, Leaf, ArrowUpDown, Zap, X } from 'lucide-react';

const CUISINES = [
  'All',
  'Biryani',
  'South Indian',
  'Dosa',
  'Pizza',
  'Burgers',
  'North Indian',
  'Desserts',
  'Kebabs',
  'Chinese',
  'Coffee',
  'Ice Cream',
];

const RestaurantFilters = ({
  search,
  setSearch,
  cuisine,
  setCuisine,
  vegOnly,
  setVegOnly,
  minRating,
  setMinRating,
  sortBy,
  setSortBy,
  fastDelivery,
  setFastDelivery,
}) => {
  return (
    <div className="space-y-4">
      {/* Top Filter Buttons & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Pure Veg Toggle */}
          <button
            type="button"
            onClick={() => setVegOnly(!vegOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition ${
              vegOnly
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>Pure Veg</span>
          </button>

          {/* 4.5+ Rating Toggle */}
          <button
            type="button"
            onClick={() => setMinRating(minRating === 4.5 ? null : 4.5)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition ${
              minRating === 4.5
                ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20'
                : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Ratings 4.5+</span>
          </button>

          {/* Fast Delivery Toggle */}
          <button
            type="button"
            onClick={() => setFastDelivery(!fastDelivery)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition ${
              fastDelivery
                ? 'bg-brand-500 text-white border-brand-500 shadow-md shadow-brand-500/20'
                : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Fast Delivery (≤25 mins)</span>
          </button>

          {/* Reset Filters button if any active */}
          {(vegOnly || minRating || fastDelivery || cuisine !== 'All' || search) && (
            <button
              type="button"
              onClick={() => {
                setVegOnly(false);
                setMinRating(null);
                setFastDelivery(false);
                setCuisine('All');
                setSearch('');
              }}
              className="flex items-center gap-1 px-3 py-2 rounded-2xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition border border-red-200 dark:border-red-900/40"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-400">Sort by:</span>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl pl-3 pr-8 py-2 text-xs font-bold text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-xs cursor-pointer"
            >
              <option value="rating">Top Rated (Default)</option>
              <option value="deliveryTime">Fastest Delivery</option>
              <option value="distance">Nearest to You</option>
              <option value="costAsc">Cost: Low to High</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-gray-400">
              <ArrowUpDown className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      {/* Cuisine Quick Tags */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CUISINES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCuisine(item)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
              cuisine === item
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950 shadow-md shadow-gray-900/20'
                : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RestaurantFilters;
