import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Sparkles,
  ShoppingBag,
  Check,
  ChevronRight,
  Filter,
  Flame,
  Info,
  Star
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import {
  FOODWALA_MENU_CATEGORIES,
  FOODWALA_MENU_DATA
} from '../../data/foodWalaMenuData';
import FoodDetailModal from './FoodDetailModal';
import AddToCartButton from '../cart/AddToCartButton';

export default function FoodWalaInteractiveMenu({ activeCategoryProp, onCategoryChange }) {
  const { addToCart } = useCart();
  const [activeCategory, setActiveCategory] = useState(activeCategoryProp || 'Biryani');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  // Hover state for floating image reveal
  const [hoveredItem, setHoveredItem] = useState(null);
  const floatingCardRef = useRef(null);

  // Detail Modal state
  const [selectedDetailItem, setSelectedDetailItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Added-to-cart temporary state per item ID
  const [addedItems, setAddedItems] = useState({});

  const containerRef = useRef(null);

  // Sync prop changes (e.g. from hero video CTA click)
  useEffect(() => {
    if (activeCategoryProp && FOODWALA_MENU_CATEGORIES.includes(activeCategoryProp)) {
      setActiveCategory(activeCategoryProp);
    }
  }, [activeCategoryProp]);

  // Smooth mouse follower for floating image reveal (direct DOM updates - zero re-render loops!)
  const handleMouseMove = (e) => {
    if (floatingCardRef.current && hoveredItem) {
      const clampX = Math.min(window.innerWidth - 320, Math.max(20, e.clientX + 30));
      const clampY = Math.min(window.innerHeight - 340, Math.max(20, e.clientY - 140));
      floatingCardRef.current.style.transform = `translate3d(${clampX}px, ${clampY}px, 0)`;
    }
  };

  // Remove any category that does not have menu food items containing in that category
  const availableCategories = FOODWALA_MENU_CATEGORIES.filter((cat) => {
    const items = FOODWALA_MENU_DATA[cat] || [];
    if (!items || items.length === 0) return false;
    if (!vegOnly && !searchQuery.trim()) return true;
    return items.some((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          item.name?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.restaurantName?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  });

  // Auto-switch if active category has no items
  useEffect(() => {
    if (availableCategories.length > 0 && !availableCategories.includes(activeCategory)) {
      setActiveCategory(availableCategories[0]);
    }
  }, [availableCategories, activeCategory]);

  // Filter items in active category
  const rawItems = FOODWALA_MENU_DATA[activeCategory] || [];
  const filteredItems = rawItems.filter((item) => {
    if (vegOnly && !item.isVeg) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchDesc = item.description?.toLowerCase().includes(q);
      const matchRest = item.restaurantName?.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchRest) return false;
    }
    return true;
  });

  const handleQuickAdd = (e, item) => {
    e.stopPropagation(); // Avoid opening modal

    const restaurantObj = {
      id: item.restaurantId || 'foodwala-kitchen',
      name: item.restaurantName || 'FoodWala Kitchen'
    };

    addToCart(restaurantObj, item);

    // Visual button feedback
    setAddedItems((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [item.id]: false }));
    }, 1200);
  };

  const handleRowClick = (item) => {
    setSelectedDetailItem(item);
    setIsModalOpen(true);
  };

  return (
    <section
      id="interactive-menu-section"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative py-24 sm:py-32 bg-[#0B0B0B] text-white border-t border-white/5 overflow-hidden select-none"
    >
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#D6A34A]/8 via-transparent to-transparent pointer-events-none blur-3xl" />

      {/* FLOATING HOVER IMAGE REVEAL (Follows Cursor via Direct Transform) */}
      <div
        ref={floatingCardRef}
        className={`fixed top-0 left-0 pointer-events-none z-40 hidden lg:block transition-all duration-200 ease-out ${
          hoveredItem ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
        style={{
          transform: 'translate3d(-999px, -999px, 0)',
          willChange: 'transform'
        }}
      >
        {hoveredItem && (
          <div className="w-64 sm:w-72 p-2.5 rounded-3xl bg-[#151515]/95 backdrop-blur-xl border border-[#D6A34A]/40 shadow-[0_25px_60px_rgba(0,0,0,0.95),_0_0_25px_rgba(214,163,74,0.35)] overflow-hidden">
            <div className="relative w-full h-48 sm:h-52 rounded-2xl overflow-hidden bg-black">
              <img
                src={hoveredItem.imageUrl}
                alt={hoveredItem.name}
                className="w-full h-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

              {/* Dish Metadata Tag on Floating Image */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium tabular-nums text-white">
                <span className="truncate max-w-[140px] font-bold text-[#F7EFE2]">
                  {hoveredItem.restaurantName}
                </span>
                <span className="text-[#D6A34A] font-bold">
                  ★ {hoveredItem.rating || '4.8'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-[#D6A34A]/30 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A34A]" />
            <span className="text-[10px] font-semibold tracking-widest text-[#D6A34A] uppercase">
              The Epicurean Selection
            </span>
          </div>

          <h2 className="text-4xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight leading-[1.05]">
            THE WHOLE TABLE.
          </h2>

          <p className="text-base sm:text-xl text-zinc-300 font-sans font-light leading-relaxed">
            Discover flavours crafted to make every moment special.
          </p>
        </div>

        {/* Category Navigation Bar (Pill Tabs) - Only categories containing food items */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {availableCategories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  if (onCategoryChange) onCategoryChange(cat);
                }}
                className={`px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 flex-shrink-0 ${
                  isActive
                    ? 'bg-[#D6A34A] text-black shadow-lg shadow-[#D6A34A]/30 scale-105'
                    : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/5'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search & Veg Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 p-3 rounded-2xl bg-[#151515] border border-white/5">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search in ${activeCategory}...`}
              className="w-full pl-10 pr-4 py-2 bg-transparent text-xs font-medium text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                vegOnly
                  ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
                  : 'bg-white/5 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  vegOnly ? 'bg-emerald-400' : 'bg-zinc-500'
                }`}
              />
              <span>Vegetarian Only</span>
            </button>
          </div>
        </div>

        {/* ELEGANT EDITORIAL LIST-BASED MENU LAYOUT */}
        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 space-y-2">
              <p className="text-sm font-sans">No culinary creations found matching your filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setVegOnly(false);
                }}
                className="text-xs font-bold text-[#D6A34A] underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isHovered = hoveredItem?.id === item.id;
              const isAdded = !!addedItems[item.id];

              return (
                <div
                  key={item.id}
                  onClick={() => handleRowClick(item)}
                  onMouseEnter={() => setHoveredItem(item)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`group relative p-4 sm:p-6 rounded-2xl transition-all duration-300 cursor-pointer border ${
                    isHovered
                      ? 'bg-white/[0.04] border-[#D6A34A]/50 shadow-xl shadow-black/50'
                      : 'bg-[#151515]/60 hover:bg-[#151515] border-white/5'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Veg/Non-Veg emblem & Dish text */}
                    <div className="flex items-start gap-4 flex-1">
                      {/* Veg / Non-Veg Emblem */}
                      <div className="mt-1 flex-shrink-0">
                        <div
                          className={`w-4 h-4 rounded-sm border flex items-center justify-center ${
                            item.isVeg
                              ? 'border-emerald-500 bg-emerald-950/40'
                              : 'border-rose-500 bg-rose-950/40'
                          }`}
                          title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Name, Provenance, & Description */}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                          <h3
                            className={`text-lg sm:text-2xl font-bold tracking-tight transition-colors duration-200 ${
                              isHovered
                                ? 'text-[#D6A34A]'
                                : 'text-white group-hover:text-[#D6A34A]'
                            }`}
                          >
                            {item.name}
                          </h3>

                          {/* Provenance Badge */}
                          <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400 px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                            {item.restaurantName}
                          </span>

                          {item.rating != null && item.rating > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 tabular-nums">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>{Number(item.rating).toFixed(1)}</span>
                            </span>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm text-zinc-400 font-normal max-w-2xl line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Right: Price & Add to Cart Action */}
                    <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                      {/* Price */}
                      <div className="text-right">
                        <span className="text-lg sm:text-2xl font-bold tabular-nums text-[#D6A34A]">
                          ₹{item.price}
                        </span>
                        <span className="block text-[10px] text-zinc-500 font-normal">
                          Inclusive of taxes
                        </span>
                      </div>

                      {/* Add to Cart Button with Quantity Controls & Flying Animation */}
                      <AddToCartButton
                        dish={item}
                        restaurant={{
                          id: item.restaurantId || 'foodwala-kitchen',
                          name: item.restaurantName || 'FoodWala Kitchen'
                        }}
                        size="md"
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Hint */}
        <div className="mt-10 text-center text-xs text-zinc-500 font-medium flex items-center justify-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#D6A34A]" />
          <span>Click any creation for custom spice levels and portion pairings</span>
        </div>
      </div>

      {/* Cinematic Food Detail Modal */}
      <FoodDetailModal
        item={selectedDetailItem}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDetailItem(null);
        }}
      />
    </section>
  );
}
