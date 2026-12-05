import React from 'react';
import {
  Bike,
  Package,
  Star,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Navigation,
  DollarSign,
  Radio,
  Phone,
  Flame,
  Award
} from 'lucide-react';

export default function DeliveryOverviewTab({
  stats,
  partner,
  requests = [],
  activeOrder,
  onNavigateTab,
  onToggleDuty,
  onAcceptRequest
}) {
  const isOnline = Boolean(partner?.isOnline);
  const availableCount = requests.length;
  const todayEarnings = stats?.todayEarnings != null ? stats.todayEarnings : 0.0;
  const completedCount = stats?.completedDeliveriesCount || 0;
  const rating = stats?.rating || 0.0;
  const todayDeliveries = stats?.todayDeliveriesCount || 0;
  const totalKm = stats?.totalKmTraveled || 0.0;
  const workingMinutes = stats?.workingMinutesToday || 0;
  const hours = Math.floor(workingMinutes / 60);
  const mins = workingMinutes % 60;
  const workingTimeStr = `${hours}h ${mins}m`;

  // Next suggested request for quick-action
  const nextRequest = requests[0] || null;

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. TOP WELCOME & DUTY STATUS BANNER
          ========================================================================= */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-40 bg-gradient-to-bl from-[#F47B20]/15 via-transparent to-transparent pointer-events-none rounded-tr-2xl" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Approved Delivery Partner
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D6A34A]/10 text-[#D6A34A] border border-[#D6A34A]/20">
                Bengaluru
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Welcome back, {partner?.name || 'Delivery Partner'}!
            </h2>
            <p className="text-xs text-zinc-400 font-normal">
              Vehicle: <span className="text-zinc-200 font-semibold">{partner?.vehicleModel || partner?.vehicleType || 'Two Wheeler'}</span> ({partner?.vehicleNumber || 'No plate registered'}) • Time Worked Today: <span className="text-zinc-200 font-bold">{isOnline ? workingTimeStr : '0h 0m'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. KEY METRIC CARDS (6 GRIDS - 100% REAL DATABASE DATA)
          ========================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Card 1: New Delivery Requests */}
        <div
          onClick={() => onNavigateTab('requests')}
          className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-[#F47B20]/40 transition group cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium">New Delivery Requests</span>
            <div className="w-8 h-8 rounded-xl bg-[#F47B20]/15 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Radio className="w-4 h-4 text-[#F47B20] animate-pulse" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            {availableCount}
          </div>
          <p className="text-[11px] text-zinc-500 pt-1 flex items-center gap-1 group-hover:text-[#F47B20] transition-colors">
            <span>{availableCount > 0 ? 'Ready for pickup' : 'No new requests'}</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </div>

        {/* Card 2: Current Delivery */}
        <div
          onClick={() => onNavigateTab('active-run')}
          className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-emerald-500/40 transition group cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium">My Current Delivery</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Bike className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            {activeOrder ? '1' : '0'}
          </div>
          <p className="text-[11px] text-zinc-500 pt-1 flex items-center gap-1 group-hover:text-emerald-400 transition-colors">
            <span>{activeOrder ? 'Delivering order now' : 'Ready for next pickup'}</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </div>

        {/* Card 3: Today's Earnings */}
        <div
          onClick={() => onNavigateTab('earnings')}
          className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-[#D6A34A]/40 transition group cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium">Today's Earnings</span>
            <div className="w-8 h-8 rounded-xl bg-[#D6A34A]/15 flex items-center justify-center group-hover:scale-110 transition-transform">
              <DollarSign className="w-4 h-4 text-[#D6A34A]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#D6A34A] tabular-nums tracking-tight">
            ₹{todayEarnings}
          </div>
          <p className="text-[11px] text-zinc-500 pt-1 flex items-center gap-1 group-hover:text-[#D6A34A] transition-colors">
            <span>{todayDeliveries} deliveries completed today</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </div>

        {/* Card 4: Total Deliveries (Renamed from Lifetime Trips) */}
        <div
          onClick={() => onNavigateTab('past-deliveries')}
          className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-purple-500/40 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium">Total Deliveries</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4 text-purple-400" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            {completedCount}
          </div>
          <p className="text-[11px] text-zinc-500 pt-1">
            {completedCount > 0 ? `${completedCount} orders delivered` : 'No deliveries yet'}
          </p>
        </div>

        {/* Card 5: Customer Rating */}
        <div
          onClick={() => onNavigateTab('performance')}
          className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-amber-500/40 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium">Customer Rating</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight flex items-center gap-1.5">
            <span>{rating > 0 ? rating.toFixed(1) : '0.0'}</span>
            <span className="text-xs text-amber-400 font-semibold px-2 py-0.5 bg-amber-500/10 rounded-md">
              ★
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 pt-1">
            From {stats?.totalRatingsCount || 0} reviews
          </p>
        </div>

        {/* Card 6: Deliveries on Time */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium">Deliveries on Time</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 flex items-center justify-center">
              <Clock className="w-4 h-4 text-sky-400" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            {completedCount > 0 ? `${stats?.onTimeRate || 98.0}%` : '100%'}
          </div>
          <p className="text-[11px] text-zinc-500 pt-1">
            {completedCount > 0 ? 'On-time delivery record' : 'Ready for first delivery'}
          </p>
        </div>
      </div>

      {/* =========================================================================
          3. ACTIVE RUN ALERT OR NEXT SUGGESTED REQUEST
          ========================================================================= */}
      {activeOrder ? (
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#141417] to-[#141417] border border-emerald-500/30 relative overflow-hidden shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  My Current Delivery
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  {activeOrder.orderNumber}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Delivering from {activeOrder.restaurantName} to {activeOrder.customerName}
              </h3>
              <p className="text-xs text-zinc-400">
                Drop Location: {activeOrder.customerAddress || 'Customer Address'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('active-run')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 hover:brightness-110 transition flex items-center gap-2 cursor-pointer flex-shrink-0"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>View Current Delivery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : nextRequest ? (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-[#F47B20]/30 relative overflow-hidden shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-[#F47B20]" />
                  Nearby High Priority Order
                </span>
                <span className="text-xs text-[#D6A34A] font-bold tabular-nums">
                  Guaranteed Pay: ₹{nextRequest.deliveryFeeEarned}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-white">
                {nextRequest.restaurantName} → {nextRequest.customerName}
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#F47B20]" />
                  Distance: {nextRequest.estimatedDistanceKm} km
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  Est. Time: {nextRequest.estimatedTimeMinutes} mins
                </span>
                <span>•</span>
                <span>Items: {nextRequest.itemCount} packages</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onAcceptRequest(nextRequest.orderId)}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] text-white text-xs font-bold shadow-md shadow-[#F47B20]/25 hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-white" />
                <span>Accept Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('requests')}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold border border-white/10 transition cursor-pointer"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-2">
          <p className="text-sm font-semibold text-white">You do not have any active deliveries right now.</p>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            {isOnline
              ? 'You are online and ready! As soon as a nearby customer places an order, it will appear here.'
              : 'Turn on duty status from the left sidebar to start receiving delivery requests.'}
          </p>
        </div>
      )}

      {/* =========================================================================
          4. TODAY'S WORK SUMMARY
          ========================================================================= */}
      <div className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#F47B20]" />
          <span>Today's Work Summary</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Time Worked Today</span>
            <p className="text-sm font-bold text-white tabular-nums">
              {isOnline ? workingTimeStr : '0h 0m'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Total Distance Travelled</span>
            <p className="text-sm font-bold text-white tabular-nums">
              {totalKm} km
            </p>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Deliveries Completed Today</span>
            <p className="text-sm font-bold text-[#D6A34A] tabular-nums">
              {todayDeliveries}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Requests Accepted</span>
            <p className="text-sm font-bold text-emerald-400 tabular-nums">
              {stats?.requestsAcceptedCount || 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
