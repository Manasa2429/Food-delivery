import React from 'react';
import { Utensils, ArrowRight, Heart, Sparkles, Shield, Clock, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FoodWalaClosingCTA({ onExploreClick }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToRestaurants = () => {
    const el = document.getElementById('restaurants-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer id="about-section" className="bg-[#0B0B0B] text-white border-t border-white/10">
      {/* FINAL CALL TO ACTION HERO BANNER */}
      <div className="relative py-24 sm:py-32 px-4 sm:px-8 overflow-hidden">
        {/* Ambient gold glow */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#D6A34A]/15 via-[#0B0B0B]/80 to-[#0B0B0B]" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#D6A34A]/30 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A34A]" />
            <span className="text-[10px] tracking-widest text-[#D6A34A] uppercase font-semibold">
              FoodWala Hospitality
            </span>
          </div>

          <h2 className="text-4xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight leading-[1.08]">
            YOUR CRAVINGS. OUR PASSION.
          </h2>

          <p className="text-lg sm:text-xl text-zinc-300 font-normal max-w-xl mx-auto leading-relaxed">
            Great food is just a click away.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={scrollToRestaurants}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-95 text-white font-bold text-sm tracking-wide shadow-xl shadow-[#D6A34A]/25 transition-all flex items-center gap-2"
            >
              <span>Explore Restaurants</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={scrollToRestaurants}
              className="px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 text-white font-bold text-sm tracking-wide backdrop-blur-md transition-all"
            >
              Order Now
            </button>
          </div>
        </div>
      </div>

      {/* BRAND VALUES ROW */}
      <div className="border-y border-white/5 py-12 px-4 sm:px-8 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02]">
          <div className="w-12 h-12 rounded-2xl bg-[#D6A34A]/10 border border-[#D6A34A]/30 flex items-center justify-center text-[#D6A34A]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Artisanal Quality</h4>
            <p className="text-xs text-zinc-400 mt-0.5">Handpicked iconic culinary institutions</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02]">
          <div className="w-12 h-12 rounded-2xl bg-[#F47B20]/10 border border-[#F47B20]/30 flex items-center justify-center text-[#F47B20]">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Express Delivery</h4>
            <p className="text-xs text-zinc-400 mt-0.5">Kitchen-to-table thermal insulated dispatch</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02]">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Verified Hygiene</h4>
            <p className="text-xs text-zinc-400 mt-0.5">FSSAI compliant master kitchens</p>
          </div>
        </div>
      </div>

      {/* FOOTER BOTTOM BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#F47B20] to-[#D6A34A] flex items-center justify-center text-white">
            <Utensils className="w-4 h-4" />
          </div>
          <span className="font-bold text-white text-base tracking-tight">FoodWala</span>
          <span>•</span>
          <span>© 2026 FoodWala Inc. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-6 text-zinc-400">
          <button onClick={scrollToTop} className="hover:text-white transition">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
