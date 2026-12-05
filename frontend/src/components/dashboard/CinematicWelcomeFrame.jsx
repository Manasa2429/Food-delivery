import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Heart, Package, MapPin, Utensils } from 'lucide-react';

export default function CinematicWelcomeFrame({
  user,
  favoriteCount = 0,
  orderCount = 0,
  addressCount = 0
}) {
  const firstName = user?.name ? user.name.split(' ')[0] : 'Gourmet';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#141417]/95 backdrop-blur-xl border border-white/10 p-6 sm:p-8 shadow-xl shadow-black/70 group"
    >
      {/* Background Photography Layer with Dark Vignette */}
      <div
        className="absolute inset-0 opacity-10 bg-cover bg-center pointer-events-none transition-transform duration-700 group-hover:scale-102"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80")',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#141417] via-[#141417]/90 to-transparent pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          {/* Subtle Accent Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#D6A34A] text-[11px] uppercase tracking-wider font-semibold">
            <Utensils className="w-3.5 h-3.5 text-[#F47B20]" />
            <span>FoodWala Dining Member</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
            Welcome back, <span className="text-[#F47B20]">{firstName}</span>
          </h2>

          <p className="text-xs sm:text-sm text-zinc-400 font-normal leading-relaxed">
            Your food journey starts here. Explore handpicked Bengaluru dishes, monitor order deliveries, and manage your saved addresses.
          </p>
        </div>

        {/* Clean Stat Metric Cards */}
        <div className="grid grid-cols-3 gap-3 w-full md:w-auto flex-shrink-0">
          {/* Favourites */}
          <div className="px-4 py-3 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 text-center backdrop-blur-sm min-w-[85px] sm:min-w-[100px]">
            <span className="block text-xl font-bold text-white tabular-nums">
              {favoriteCount}
            </span>
            <span className="text-[11px] font-medium text-zinc-400 flex items-center justify-center gap-1.5 mt-0.5">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400/20" />
              <span>Favourites</span>
            </span>
          </div>

          {/* Orders */}
          <div className="px-4 py-3 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 text-center backdrop-blur-sm min-w-[85px] sm:min-w-[100px]">
            <span className="block text-xl font-bold text-white tabular-nums">
              {orderCount}
            </span>
            <span className="text-[11px] font-medium text-zinc-400 flex items-center justify-center gap-1.5 mt-0.5">
              <Package className="w-3.5 h-3.5 text-[#D6A34A]" />
              <span>Orders</span>
            </span>
          </div>

          {/* Addresses */}
          <div className="px-4 py-3 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 text-center backdrop-blur-sm min-w-[85px] sm:min-w-[100px]">
            <span className="block text-xl font-bold text-white tabular-nums">
              {addressCount}
            </span>
            <span className="text-[11px] font-medium text-zinc-400 flex items-center justify-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#F47B20]" />
              <span>Addresses</span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
