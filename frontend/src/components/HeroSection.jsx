import React, { useState } from 'react';
import { Search, ArrowRight, Sparkles, Store, Utensils, Award } from 'lucide-react';
import AstraDotMatrix from './AstraDotMatrix';

const HeroSection = ({ search, setSearch, onSelectCuisine }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const { currentTarget, clientX, clientY } = e;
    const rect = currentTarget.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((clientY - rect.top) / rect.height - 0.5) * 16;
    setMousePos({ x, y });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden bg-slate-950 text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 rounded-b-[2.5rem] sm:rounded-b-[4rem] shadow-2xl border-b border-white/10"
    >
      {/* ChatGPT Astra Dot Matrix Canvas Background */}
      <AstraDotMatrix />

      {/* Ambient background glow orbs */}
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none animate-pulse-glow"></div>
      <div className="absolute -bottom-24 right-1/4 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10 flex flex-col items-center text-center space-y-8">
        {/* Top Astra Pill Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 backdrop-blur-xl text-xs font-semibold text-brand-300 transition shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span>Curated Heritage Eateries & Fine Dining in Bengaluru</span>
        </div>

        {/* Main Headline */}
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-white">
            Discover Bengaluru's <br />
            <span className="bg-gradient-to-r from-amber-400 via-brand-400 to-orange-400 bg-clip-text text-transparent">
              Most Iconic Dining
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-gray-400 font-normal max-w-2xl mx-auto leading-relaxed">
            From 80-year-old historic breakfast tiffin rooms to sizzling wood-fired pizzerias and fragrant biryani legends. Freshly prepared, promptly delivered.
          </p>
        </div>

        {/* Search Bar (Centered, elegant, high conversion) */}
        <div className="w-full max-w-xl">
          <div className="relative flex items-center bg-white/10 dark:bg-white/10 hover:bg-white/15 focus-within:bg-white/20 backdrop-blur-2xl rounded-2xl p-2 border border-white/20 shadow-2xl transition duration-300">
            <div className="pl-3 text-gray-300">
              <Search className="w-5 h-5 text-brand-400" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by restaurant name, cuisine or signature dish..."
              className="w-full px-3 py-2 text-xs sm:text-sm text-white placeholder-gray-400 focus:outline-none bg-transparent"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="px-2 text-gray-400 hover:text-white text-xs font-bold"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-brand-500/30 flex-shrink-0"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Highlights Stats (Subtle, sleek, professional) */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 pt-4 text-xs font-semibold text-gray-400">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-brand-400" />
            <span>50+ Legendary Dining Destinations</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>100% Genuine Restaurant Ambiance</span>
          </div>
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-emerald-400" />
            <span>Authentic Real Menus & Prices</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
