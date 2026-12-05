import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Heart,
  Store,
  Plus,
  Minus,
  UtensilsCrossed,
  LayoutGrid,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Card3DTilt from '../common/Card3DTilt';

export default function Wishlist3DCarousel({
  dishes = [],
  onAddToCart,
  onToggleFavorite,
  isFavorite = () => true,
  getItemQuantityInCart = () => 0
}) {
  const [viewMode, setViewMode] = useState('carousel'); // 'carousel' | 'grid'
  const [carouselIndex, setCarouselIndex] = useState(0);

  if (!dishes || dishes.length === 0) {
    return (
      <div className="py-16 text-center space-y-5 max-w-md mx-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="w-18 h-18 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400"
        >
          <Heart className="w-9 h-9 text-rose-500/70" />
        </motion.div>

        <div className="space-y-1.5">
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Your favourites are waiting!
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Discover your favourites and add a little happiness to your day.
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-[#F47B20]/25 cursor-pointer active:scale-95"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Explore Menu</span>
          </Link>
        </div>
      </div>
    );
  }

  const handlePrev = () => {
    setCarouselIndex((prev) => (prev > 0 ? prev - 1 : dishes.length - 1));
  };

  const handleNext = () => {
    setCarouselIndex((prev) => (prev < dishes.length - 1 ? prev + 1 : 0));
  };

  // Helper to render an individual dish card
  const renderDishCard = (dish, isCenter = true) => {
    if (!dish) return null;
    const qtyInCart = getItemQuantityInCart(dish.id);
    const isFav = isFavorite(dish.id);

    return (
      <Card3DTilt key={dish.id} maxTilt={isCenter ? 3 : 0} className="h-full">
        <div className="h-full rounded-2xl bg-[#17171d]/95 border border-white/10 hover:border-white/20 transition-all duration-300 shadow-xl shadow-black/60 flex flex-col justify-between overflow-hidden group">
          {/* Top: Image & Tag Badges */}
          <div>
            <div className="relative w-full h-44 overflow-hidden bg-black/60">
              <img
                src={
                  dish.imageUrl ||
                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'
                }
                alt={dish.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />

              {/* Veg / Non-Veg Indicator */}
              <div
                className={`absolute top-3 left-3 w-4 h-4 rounded-xs border flex items-center justify-center bg-black/80 backdrop-blur-sm ${
                  dish.isVeg ? 'border-emerald-500' : 'border-rose-500'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    dish.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
              </div>

              {/* Heart Favourite Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(dish);
                }}
                className="absolute top-3 right-3 p-2 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md text-white transition cursor-pointer active:scale-90"
                title={isFav ? 'Remove from favourites' : 'Save to favourites'}
                aria-label={`Toggle favourite for ${dish.name}`}
              >
                <motion.div
                  animate={{ scale: isFav ? [1, 1.25, 1] : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      isFav ? 'text-rose-500 fill-rose-500' : 'text-zinc-400'
                    }`}
                  />
                </motion.div>
              </button>

              {/* Category Tag */}
              {dish.category && (
                <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm text-[10px] text-zinc-300 font-semibold border border-white/10 uppercase tracking-wider">
                  {dish.category}
                </div>
              )}
            </div>

            {/* Content: Aligned Info */}
            <div className="p-4 sm:p-5 space-y-1.5">
              {dish.restaurantName && (
                <p className="text-xs text-zinc-400 truncate flex items-center gap-1.5 font-medium">
                  <Store className="w-3 h-3 text-[#F47B20] flex-shrink-0" />
                  <span>{dish.restaurantName}</span>
                </p>
              )}

              <h4 className="text-base font-semibold text-white tracking-tight truncate group-hover:text-[#F47B20] transition-colors">
                {dish.name}
              </h4>

              <p className="text-xs text-zinc-400 font-normal line-clamp-2 leading-relaxed min-h-[32px]">
                {dish.description || 'Authentic Bengaluru delicacy prepared fresh to order.'}
              </p>
            </div>
          </div>

          {/* Footer: Price & Add to Cart Controls */}
          <div className="p-4 sm:p-5 pt-0 border-t border-white/5 flex items-center justify-between gap-3 mt-auto">
            <div>
              <span className="block text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Price</span>
              <span className="text-base tabular-nums font-bold text-[#D6A34A]">
                ₹{dish.price}
              </span>
            </div>

            <div>
              {qtyInCart > 0 ? (
                <div className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-black/70 border border-white/15 rounded-xl shadow-sm">
                  <span className="text-xs tabular-nums font-semibold text-zinc-300">
                    {qtyInCart} in Cart
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToCart(dish)}
                    className="p-1 rounded-lg bg-[#F47B20] text-white hover:bg-[#ea580c] transition active:scale-90 cursor-pointer"
                    title="Add another"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(dish)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] text-white font-bold text-xs transition active:scale-95 shadow-md shadow-[#F47B20]/20 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </Card3DTilt>
    );
  };

  const prevIndex = carouselIndex > 0 ? carouselIndex - 1 : dishes.length - 1;
  const nextIndex = carouselIndex < dishes.length - 1 ? carouselIndex + 1 : 0;

  return (
    <div className="space-y-6">
      {/* Section Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Saved Favourites
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {dishes.length} {dishes.length === 1 ? 'favourite dish' : 'favourite dishes'} in your private collection
          </p>
        </div>

        {/* View Toggle */}
        <div className="p-1 rounded-xl bg-white/5 border border-white/10 flex items-center text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('carousel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              viewMode === 'carousel'
                ? 'bg-[#F47B20] text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>3D Carousel</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#F47B20] text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>All Cards</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'carousel' ? (
        /* REFINED HORIZONTAL 3D CAROUSEL:
           Middle card is prominent, neighbouring cards remain smaller and subtly angled (7°) */
        <div className="py-2 space-y-6">
          <div
            className="relative w-full max-w-2xl mx-auto flex items-center justify-center min-h-[380px]"
            style={{ perspective: 1000, transformStyle: 'preserve-3d' }}
          >
            {/* Left Neighbour (Subtly smaller, angled 7deg, slightly offset) */}
            {dishes.length > 1 && (
              <div
                onClick={handlePrev}
                style={{
                  transform: 'translateX(-48%) scale(0.88) rotateY(7deg)',
                  transformStyle: 'preserve-3d',
                  zIndex: 5
                }}
                className="absolute w-[280px] sm:w-[320px] opacity-40 hover:opacity-75 transition-all duration-400 cursor-pointer hidden sm:block pointer-events-auto"
              >
                {renderDishCard(dishes[prevIndex], false)}
              </div>
            )}

            {/* Center Active Card (Prominent, scale 1, full opacity, z-20) */}
            <div
              style={{
                transform: 'scale(1) rotateY(0deg)',
                transformStyle: 'preserve-3d',
                zIndex: 20
              }}
              className="relative w-full max-w-[340px] sm:max-w-[360px] shadow-2xl"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={dishes[carouselIndex]?.id || carouselIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  {renderDishCard(dishes[carouselIndex], true)}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Neighbour (Subtly smaller, angled -7deg, slightly offset) */}
            {dishes.length > 1 && (
              <div
                onClick={handleNext}
                style={{
                  transform: 'translateX(48%) scale(0.88) rotateY(-7deg)',
                  transformStyle: 'preserve-3d',
                  zIndex: 5
                }}
                className="absolute w-[280px] sm:w-[320px] opacity-40 hover:opacity-75 transition-all duration-400 cursor-pointer hidden sm:block pointer-events-auto"
              >
                {renderDishCard(dishes[nextIndex], false)}
              </div>
            )}
          </div>

          {/* Carousel Controls: Previous / Next & Counter */}
          {dishes.length > 1 && (
            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white transition active:scale-95 cursor-pointer"
                title="Previous Dish"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {dishes.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCarouselIndex(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      carouselIndex === i
                        ? 'w-6 bg-[#F47B20]'
                        : 'w-1.5 bg-white/20 hover:bg-white/40'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white transition active:scale-95 cursor-pointer"
                title="Next Dish"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* CATALOGUE GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {dishes.map((dish) => renderDishCard(dish, true))}
        </div>
      )}
    </div>
  );
}
