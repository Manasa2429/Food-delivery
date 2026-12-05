import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Clock,
  Bike,
  Percent,
  Search,
  Filter,
  Flame,
  ArrowRight,
  Sparkles,
  MapPin
} from 'lucide-react';

const TABS = [
  { id: 'near-you', label: 'Restaurants Near You' },
  { id: 'top-rated', label: 'Top Rated (4.7+ ★)' },
  { id: 'popular', label: 'Popular Bengaluru Icons' },
  { id: 'fast-delivery', label: 'Fast Delivery (<25 min)' },
  { id: 'best-offers', label: 'Best Offers & Discounts' }
];

export default function RestaurantDiscovery({
  restaurants = [],
  loading = false,
  selectedCategory = null
}) {
  const [activeTab, setActiveTab] = useState('near-you');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter restaurants based on active tab & category
  const filteredList = restaurants.filter((r) => {
    // 1. Search text filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.name?.toLowerCase().includes(q);
      const matchCuisine = r.cuisineTypes?.some((c) => c.toLowerCase().includes(q));
      if (!matchName && !matchCuisine) return false;
    }

    // 2. Category filter if selected from circular categories
    if (selectedCategory) {
      const matchCat = r.cuisineTypes?.some(
        (c) => c.toLowerCase().includes(selectedCategory.toLowerCase())
      );
      if (!matchCat) return false;
    }

    // 3. Tab filter
    if (activeTab === 'top-rated') {
      return (r.rating || 0) >= 4.7;
    }
    if (activeTab === 'fast-delivery') {
      return (r.deliveryTimeMin || 30) <= 25;
    }
    if (activeTab === 'best-offers') {
      return (r.specialOffers && r.specialOffers.length > 0) || (r.rating || 0) >= 4.8;
    }

    return true;
  });

  return (
    <section id="restaurants-section" className="py-12 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F36B38] flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Curated Dining Network
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#17191C] tracking-tight">
              Discover Bengaluru's Finest Kitchens
            </h2>
            <p className="text-sm text-[#77716B] mt-1.5 font-normal">
              Authentic heritage institutions and contemporary eateries delivering freshly prepared meals.
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant or dish..."
              className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-amber-200 text-xs font-semibold text-[#17191C] focus:outline-none focus:ring-2 focus:ring-[#F36B38] shadow-xs"
            />
          </div>
        </div>

        {/* Filter Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all duration-300 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#17191C] text-white shadow-md'
                  : 'bg-white text-[#77716B] hover:text-[#17191C] border border-amber-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#F36B38] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs font-bold text-[#77716B]">Loading verified Bengaluru kitchens...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-amber-100 shadow-sm">
            <p className="text-sm font-bold text-[#17191C]">No restaurants found matching criteria.</p>
            <p className="text-xs text-[#77716B] mt-1">Try selecting another tab or clearing search.</p>
          </div>
        ) : (
          /* Responsive Restaurant Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredList.map((rest) => {
              const isClosed = rest.open === false || rest.isOpen === false;

              return (
              <div
                key={rest.id}
                className={`bg-white rounded-3xl p-3.5 shadow-sm hover:shadow-xl transition-all duration-300 border flex flex-col justify-between group ${
                  isClosed ? 'border-rose-200 opacity-75' : 'border-amber-100'
                }`}
              >
                <div>
                  {/* Restaurant Banner Image */}
                  <div className="relative h-44 rounded-2xl overflow-hidden bg-gray-100 mb-3">
                    <img
                      src={
                        rest.bannerImageUrl ||
                        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'
                      }
                      alt={rest.name}
                      className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                        isClosed ? 'grayscale-[0.3]' : ''
                      }`}
                      loading="lazy"
                      onError={(e) => {
                        e.target.src =
                          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80';
                      }}
                    />

                    {/* Store Status Pill */}
                    <div
                      className={`absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black shadow-xs ${
                        isClosed ? 'bg-rose-100 text-rose-700' : 'bg-white/90 backdrop-blur-md text-emerald-800'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isClosed ? 'bg-rose-600' : 'bg-emerald-600 animate-pulse'}`} />
                      <span>{isClosed ? 'Unavailable' : 'Open Now'}</span>
                    </div>

                    {/* Star Rating Badge */}
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-white text-[11px] font-black">
                      <Star className="w-3.5 h-3.5 fill-[#E7B96B] text-[#E7B96B]" />
                      <span className="tabular-nums">{rest.rating || 4.5}</span>
                    </div>

                    {/* Delivery ETA Pill */}
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-white text-[10px] font-bold">
                      <Clock className="w-3 h-3 text-[#F36B38]" />
                      <span className="tabular-nums">{rest.deliveryTimeMin || 30} mins</span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="px-1">
                    <h4 className="text-base font-bold text-[#17191C] group-hover:text-[#F36B38] transition leading-tight">
                      {rest.name}
                    </h4>

                    <p className="text-[11px] text-[#77716B] mt-1 line-clamp-1 font-normal">
                      {rest.cuisineTypes?.join(' • ') || 'Indian, Multi-Cuisine'}
                    </p>

                    <div className="flex items-center gap-1 text-[11px] text-[#77716B] mt-1 font-normal">
                      <MapPin className="w-3 h-3 text-[#F36B38] flex-shrink-0" />
                      <span className="truncate">{rest.address || 'Bengaluru'}</span>
                    </div>

                    {/* Special Offers Badge if available */}
                    {rest.specialOffers && rest.specialOffers.length > 0 && (
                      <div className="mt-2.5 flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-50 text-purple-700 text-[10px] font-semibold">
                        <Percent className="w-3 h-3 text-purple-600 flex-shrink-0" />
                        <span className="truncate">{rest.specialOffers[0]}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Bar: Price For Two & View Menu CTA */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between px-1">
                  <div>
                    <span className="text-[10px] text-[#77716B] uppercase font-semibold block">
                      Cost for Two
                    </span>
                    <span className="text-xs font-bold text-[#17191C] tabular-nums">
                      ₹{rest.priceForTwo || 400}
                    </span>
                  </div>

                  <Link
                    to={`/restaurants/${rest.id}`}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black rounded-xl shadow-md transition active:scale-95 ${
                      isClosed
                        ? 'bg-zinc-100 border border-rose-200 text-rose-600 hover:bg-zinc-200'
                        : 'bg-[#F36B38] hover:bg-[#ea580c] text-white shadow-[#F36B38]/20'
                    }`}
                  >
                    <span>{isClosed ? 'Unavailable' : 'View Menu'}</span>
                    <ArrowRight className="w-3 h-3" />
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
