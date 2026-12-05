import React, { useState } from 'react';
import { ArrowDown, Check, Plus, MousePointer, Flame, Compass } from 'lucide-react';
import { useCart } from '../../../context/CartContext';

/**
 * Editorial Cinema Navigation HUD
 * Persistent discrete scrubber, scene quick-jump chips, and instant order action.
 */
export default function CinematicHud({
  scenes = [],
  activeIndex = 0,
  scrollProgress = 0,
  onJumpToScene,
  onSkipToContent
}) {
  const { addToCart, cartItems } = useCart();
  const [addedSuccess, setAddedSuccess] = useState(false);

  const activeDish = scenes[activeIndex] || scenes[0];

  const handleQuickAdd = () => {
    if (!activeDish) return;
    addToCart({
      id: `hero-${activeDish.id}`,
      name: activeDish.name,
      price: activeDish.price,
      restaurantId: activeDish.restaurantId,
      restaurantName: activeDish.restaurantName,
      imageUrl: activeDish.heroImage,
      isVeg: activeDish.isVeg
    });
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2000);
  };

  const isAlreadyInCart = (cartItems || []).some(
    (item) => (item.itemId || item.id) === `hero-${activeDish?.id}` || item.name === activeDish?.name
  );

  return (
    <>
      {/* 1. TOP STATUS PILL (Heritage Counter Indicator) */}
      <div className="absolute top-6 left-6 z-30 pointer-events-auto flex items-center gap-3">
        <div className="px-4 py-2 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F36B38] animate-pulse" />
          <Flame className="w-4 h-4 text-[#F36B38]" />
          <span className="text-xs font-bold tracking-widest text-white uppercase font-sans">
            Station {activeDish?.number} of 05 • {activeDish?.restaurantName}
          </span>
          <span className="hidden sm:inline-block text-[11px] text-zinc-400 border-l border-white/20 pl-2">
            {activeDish?.location}
          </span>
        </div>
      </div>

      {/* 2. TOP RIGHT QUICK-ACTION: Skip to Explore */}
      <div className="absolute top-6 right-6 z-30 pointer-events-auto flex items-center gap-3">
        <button
          onClick={onSkipToContent}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white/90 hover:text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-lg shadow-black/40"
        >
          <span>Skip to Restaurants</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#E7B96B]" />
        </button>
      </div>

      {/* 3. BOTTOM TIMELINE & DIRECT STATION SWITCHER */}
      <div className="absolute bottom-6 inset-x-0 mx-auto max-w-5xl px-4 sm:px-8 z-30 pointer-events-auto">
        <div className="p-3 sm:p-4 rounded-3xl bg-black/60 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/80 flex flex-col gap-3">
          {/* 5-Segment Timeline Progress Bars */}
          <div className="grid grid-cols-5 gap-2 w-full items-center">
            {scenes.map((scene, i) => {
              const segStart = i * 0.2;
              const segEnd = (i + 1) * 0.2;
              let segProgress = 0;
              if (scrollProgress >= segEnd) {
                segProgress = 1;
              } else if (scrollProgress > segStart) {
                segProgress = (scrollProgress - segStart) / 0.2;
              }

              const isCurrent = i === activeIndex;

              return (
                <button
                  key={scene.id}
                  onClick={() => onJumpToScene(i)}
                  className="group relative h-2 sm:h-2.5 rounded-full overflow-hidden bg-white/15 hover:bg-white/30 transition-all cursor-pointer"
                  title={`Jump to ${scene.name}`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-100 ${
                      isCurrent
                        ? 'bg-gradient-to-r from-[#F36B38] to-[#E7B96B] shadow-sm shadow-[#F36B38]/50'
                        : segProgress === 1
                        ? 'bg-[#F36B38]'
                        : 'bg-transparent'
                    }`}
                    style={{ width: `${segProgress * 100}%` }}
                  />
                </button>
              );
            })}
          </div>

          {/* Station Pills, Scroll Indicator & Quick Order Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            {/* Station Selector Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
              {scenes.map((scene, i) => {
                const isActive = i === activeIndex;
                return (
                  <button
                    key={scene.id}
                    onClick={() => onJumpToScene(i)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-white text-zinc-900 shadow-md shadow-white/20 scale-105'
                        : 'text-white/60 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="font-medium text-[10px] tabular-nums opacity-60">{scene.number}</span>
                    <span>{scene.name.split(' ')[0]} {scene.name.split(' ')[1] || ''}</span>
                  </button>
                );
              })}
            </div>

            {/* Scroll Indicator & Quick Add Cart CTA */}
            <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
              {/* Scroll guidance hint */}
              <div className="hidden lg:flex items-center gap-2 text-[11px] text-white/50">
                <MousePointer className="w-3.5 h-3.5 text-[#E7B96B] animate-bounce" />
                <span className="tracking-wide">Scroll to transition dishes</span>
              </div>

              {/* Order This Dish Button */}
              <button
                onClick={handleQuickAdd}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F36B38] to-[#E7B96B] hover:brightness-110 active:scale-95 text-white font-bold text-xs tracking-wide shadow-lg shadow-[#F36B38]/30 flex items-center gap-2 transition-all"
              >
                {addedSuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Order • ₹{activeDish?.price}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
