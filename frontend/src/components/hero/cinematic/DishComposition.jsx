import React from 'react';
import { Sparkles, Utensils } from 'lucide-react';

/**
 * Photorealistic Hero Food Composition
 * Renders high-resolution dish presentation with soft dynamic contact shadows,
 * golden brass thali framing, and interactive 3D tilt.
 */
export default function DishComposition({ dish, mouseX = 0, mouseY = 0, isCurrent = true }) {
  if (!dish) return null;

  // 3D Tilt calculation
  const tiltX = -mouseY * 12; // tilt around X axis
  const tiltY = mouseX * 16;  // tilt around Y axis

  return (
    <div
      className={`relative w-full max-w-[340px] sm:max-w-[420px] md:max-w-[500px] lg:max-w-[560px] aspect-square mx-auto flex items-center justify-center transition-opacity duration-700 ${
        isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        perspective: '1200px',
        transformStyle: 'preserve-3d'
      }}
    >
      {/* 1. DEEP CONTACT SHADOW ON CULINARY SLATE */}
      <div
        className="absolute w-[82%] h-[26%] -bottom-6 rounded-[100%] pointer-events-none transition-transform duration-300"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.45) 50%, transparent 80%)',
          filter: 'blur(16px)',
          transform: `scale(${1 + Math.abs(mouseX) * 0.05})`
        }}
      />

      {/* 2. AMBIENT GLOW BACKLIGHT MATCHING THE DISH'S ACCENT */}
      <div
        className="absolute inset-4 rounded-full pointer-events-none transition-all duration-1000"
        style={{
          background: `radial-gradient(circle at center, ${dish.glowColor || 'rgba(243,107,56,0.22)'} 0%, transparent 70%)`,
          filter: 'blur(36px)',
          transform: 'scale(1.15)'
        }}
      />

      {/* 3. MAIN 3D TILT CONTAINER */}
      <div
        className="relative w-full h-full rounded-full p-3 sm:p-4 transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1, 1, 1)`,
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Brass / Copper Heritage Thali Rim */}
        <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-[#E7B96B]/50 shadow-[0_0_40px_rgba(231,185,107,0.2)] pointer-events-none">
          <div className="absolute inset-1 rounded-full border border-white/20" />
        </div>

        {/* High-Resolution Culinary Photograph */}
        <div className="relative w-full h-full rounded-full overflow-hidden shadow-2xl shadow-black/90 bg-[#121417]">
          <img
            src={dish.heroImage}
            alt={dish.name}
            className="w-full h-full object-cover object-center transform transition-transform duration-700 hover:scale-105"
            loading="eager"
          />

          {/* Cinematic Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
          <div className="absolute inset-0 ring-1 ring-inset ring-white/15 rounded-full pointer-events-none" />
        </div>

        {/* Floating Accompaniments Badge (Bottom Right of Platter) */}
        <div
          className="absolute -bottom-2 -right-2 sm:bottom-4 sm:right-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-black/75 backdrop-blur-md border border-[#E7B96B]/30 shadow-2xl flex items-center gap-2 transition-transform duration-300"
          style={{ transform: 'translateZ(35px)' }}
        >
          <Utensils className="w-3.5 h-3.5 text-[#E7B96B]" />
          <div className="text-left">
            <span className="block text-[9px] sm:text-[10px] text-amber-300/80 uppercase tracking-widest font-semibold">
              Serving Style
            </span>
            <span className="block text-xs font-semibold text-white tracking-wide">
              {dish.servingStyle}
            </span>
          </div>
        </div>

        {/* Spice Level & Calorie Badge (Top Left of Platter) */}
        <div
          className="absolute -top-1 -left-2 sm:top-4 sm:left-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 shadow-2xl flex items-center gap-2"
          style={{ transform: 'translateZ(30px)' }}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div className="text-left">
            <span className="block text-[9px] sm:text-[10px] text-zinc-400 font-medium tabular-nums">
              {dish.calories} • {dish.spiceLevel}
            </span>
            <span className="block text-xs font-bold text-white tracking-wide">
              {dish.restaurantName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
