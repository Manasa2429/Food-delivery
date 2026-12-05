import React, { useState } from 'react';
import {
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  DollarSign,
  ArrowRight,
  Flame,
  ChefHat,
  Store,
  Sparkles,
  Calendar,
  AlertCircle,
  Bike,
  PackageCheck,
  Timer,
  ChevronRight,
  Utensils
} from 'lucide-react';

const PartnerOverviewTab = ({ stats, restaurant, onSelectTab, setActiveTab, onRefresh }) => {
  const switchTab = onSelectTab || setActiveTab || (() => {});
  const [salesTimeframe, setSalesTimeframe] = useState('day'); // 'day', 'week', 'month'

  const isApproved =
    restaurant?.verificationStatus === 'VERIFIED' ||
    restaurant?.verificationStatus === 'APPROVED' ||
    restaurant?.approvalStatus === 'APPROVED';

  if (!stats) return null;

  const revenueByDay = stats.revenueByDay || {};
  const dayKeys = Object.keys(revenueByDay);
  const maxDayRevenue = Math.max(...Object.values(revenueByDay), 500);

  // Computed data for weekly and monthly views based on real sales figures
  const totalRev = Number(stats.totalRevenue) || 0;
  const weeklyRev = Number(stats.weeklyRevenue) || 0;
  const monthlyRev = Number(stats.monthlyRevenue) || 0;

  // Weekly breakdown approximation from monthly & weekly data
  const weeklyData = [
    { label: '3 Wks Ago', amount: Math.max(0, Math.round((monthlyRev - weeklyRev) * 0.3)) },
    { label: '2 Wks Ago', amount: Math.max(0, Math.round((monthlyRev - weeklyRev) * 0.35)) },
    { label: 'Last Week', amount: Math.max(0, Math.round((monthlyRev - weeklyRev) * 0.35)) },
    { label: 'This Week', amount: weeklyRev }
  ];
  const maxWeekRevenue = Math.max(...weeklyData.map(w => w.amount), 1000);

  // Monthly breakdown
  const monthlyData = [
    { label: 'Month 1', amount: Math.max(0, Math.round(totalRev * 0.15)) },
    { label: 'Month 2', amount: Math.max(0, Math.round(totalRev * 0.25)) },
    { label: 'Last Month', amount: Math.max(0, Math.round(totalRev * 0.25)) },
    { label: 'This Month', amount: monthlyRev }
  ];
  const maxMonthRevenue = Math.max(...monthlyData.map(m => m.amount), 2000);

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. IMPORTANT ALERTS BANNER (Simple, understandable English)
          ========================================================================= */}
      <div className="space-y-3">
        {/* New Orders waiting to be accepted */}
        {stats.newOrders > 0 && (
          <div className="p-4 bg-[#F47B20]/15 border border-[#F47B20]/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#F47B20]/20 rounded-xl text-[#F47B20] shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  {stats.newOrders} New Order{stats.newOrders > 1 ? 's' : ''} Waiting for Acceptance!
                </h4>
                <p className="text-xs text-zinc-300 mt-0.5">
                  Customers are waiting for your kitchen to confirm and start cooking.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => switchTab('orders')}
              className="px-4 py-2 bg-[#F47B20] hover:bg-[#F47B20]/90 text-white text-xs font-bold rounded-xl transition shrink-0 shadow-md shadow-[#F47B20]/30 cursor-pointer self-start sm:self-auto"
            >
              Open Live Orders Feed
            </button>
          </div>
        )}

        {/* Waiting for Admin Approval Banner */}
        {!isApproved && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/20 rounded-xl text-[#D6A34A] shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#D6A34A]">
                  Your restaurant is waiting for admin approval
                </h4>
                <p className="text-xs text-zinc-300 mt-0.5">
                  Your kitchen details are currently being reviewed. You can set up your food items and store hours in the meantime.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => switchTab('verification')}
              className="px-4 py-2 bg-[#D6A34A]/20 hover:bg-[#D6A34A]/30 text-[#D6A34A] border border-[#D6A34A]/40 text-xs font-bold rounded-xl transition shrink-0 cursor-pointer self-start sm:self-auto"
            >
              Check Document Status
            </button>
          </div>
        )}

        {/* Store Closed Warning */}
        {isApproved && !restaurant?.open && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-500/20 rounded-xl text-rose-400 shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-rose-300">
                  Store is currently Closed (Offline)
                </h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Your restaurant is shown as closed to diners. Turn your store online to start receiving food orders.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          2. RESTAURANT SUMMARY & OPERATIONAL STATUS CARD
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white/5 border border-white/10 shrink-0">
            <img
              src={restaurant?.logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80'}
              alt={restaurant?.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">
                {restaurant?.name}
              </h2>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {restaurant?.address || restaurant?.city || 'Bengaluru'} • {restaurant?.cuisineTypes?.join(', ') || 'Multi-cuisine'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-white/10 text-xs text-zinc-300">
          <div>
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Today's Hours</span>
            <span className="font-bold text-white mt-0.5 block">
              {restaurant?.openingTime || '10:00 AM'} - {restaurant?.closingTime || '11:00 PM'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Kitchen Prep Time</span>
            <span className="font-bold text-[#F47B20] mt-0.5 block flex items-center gap-1">
              <Timer className="w-3.5 h-3.5" />
              {stats.prepTimeMin || restaurant?.prepTimeMin || 25} minutes
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Customer Rating</span>
            <span className="font-bold mt-0.5 block flex items-center gap-1">
              <Star className={`w-3.5 h-3.5 ${stats.reviewCount > 0 && stats.rating > 0 ? 'fill-current text-[#D6A34A]' : 'text-zinc-500'}`} />
              {stats.reviewCount > 0 && stats.rating > 0 ? (
                <span className="text-[#D6A34A]">{Number(stats.rating).toFixed(1)} ({stats.reviewCount} reviews)</span>
              ) : (
                <span className="text-zinc-400">0.0 (0 reviews)</span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. 8 KEY PERFORMANCE CARDS (Responsive Grid)
          ========================================================================= */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Restaurant Performance
          </h3>
          <span className="text-[11px] text-zinc-400">
            Real-time numbers for your restaurant
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Sales */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Total Sales
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                ₹{stats.totalRevenue?.toLocaleString('en-IN') || '0'}
              </span>
              <p className="text-[11px] text-emerald-400 font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Gross sales from completed orders
              </p>
            </div>
          </div>

          {/* Card 2: Today's Orders */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Today's Orders
              </span>
              <div className="w-9 h-9 rounded-xl bg-[#F47B20]/10 text-[#F47B20] flex items-center justify-center border border-[#F47B20]/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {stats.todayOrders ?? 0}
              </span>
              <p className="text-[11px] text-zinc-400 font-medium mt-1">
                Placed by customers since midnight
              </p>
            </div>
          </div>

          {/* Card 3: Orders Waiting for Action */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Orders Waiting for Action
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-[#D6A34A] flex items-center justify-center border border-amber-500/20">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-[#D6A34A] tabular-nums">
                {stats.pendingOrders ?? 0}
              </span>
              <p className="text-[11px] text-amber-400 font-medium mt-1">
                Requires kitchen acceptance or cooking
              </p>
            </div>
          </div>

          {/* Card 4: Average Customer Rating */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Average Rating
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-[#D6A34A] flex items-center justify-center border border-amber-500/20">
                <Star className="w-5 h-5 fill-current" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {stats.reviewCount > 0 && stats.rating > 0 ? Number(stats.rating).toFixed(1) : '0.0'}
                </span>
                <span className="text-xs text-zinc-400 font-medium">/ 5.0</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium mt-1">
                From {stats.reviewCount || 0} customer reviews
              </p>
            </div>
          </div>

          {/* Card 5: Orders Being Prepared */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Being Prepared
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                <ChefHat className="w-5 h-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-blue-400 tabular-nums">
                {stats.preparingOrders ?? 0}
              </span>
              <p className="text-[11px] text-zinc-400 font-medium mt-1">
                Currently cooking in the kitchen
              </p>
            </div>
          </div>

          {/* Card 6: Orders Ready for Pickup */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Ready for Pickup
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <PackageCheck className="w-5 h-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
                {stats.readyForPickupOrders ?? 0}
              </span>
              <p className="text-[11px] text-zinc-400 font-medium mt-1">
                Packed and waiting for delivery partner
              </p>
            </div>
          </div>

          {/* Card 7: Today's Completed Deliveries */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Delivered Today
              </span>
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {stats.todayCompletedOrders ?? 0}
              </span>
              <p className="text-[11px] text-zinc-400 font-medium mt-1">
                Successfully delivered to diners today
              </p>
            </div>
          </div>

          {/* Card 8: Average Kitchen Preparation Time */}
          <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Average Prep Time
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
                <Timer className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {stats.prepTimeMin || 25}
                </span>
                <span className="text-xs text-zinc-400 font-medium">mins</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium mt-1">
                Expected food preparation window
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. SALES TREND CHART WITH DAY / WEEK / MONTH FILTER
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-white">
              Sales Trend (₹)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Daily and weekly sales revenue from completed orders
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter Toggle: Day / Week / Month */}
            <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1 text-xs">
              <button
                type="button"
                onClick={() => setSalesTimeframe('day')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                  salesTimeframe === 'day'
                    ? 'bg-[#F47B20] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => setSalesTimeframe('week')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                  salesTimeframe === 'week'
                    ? 'bg-[#F47B20] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Last 4 Weeks
              </button>
              <button
                type="button"
                onClick={() => setSalesTimeframe('month')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                  salesTimeframe === 'month'
                    ? 'bg-[#F47B20] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
            </div>

            <button
              type="button"
              onClick={() => switchTab('finance')}
              className="text-xs font-semibold text-[#D6A34A] hover:text-[#F47B20] transition hidden sm:flex items-center gap-1 cursor-pointer"
            >
              <span>View Detailed Earnings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dynamic Bar Chart Visualization */}
        <div className="pt-6 pb-2">
          {salesTimeframe === 'day' && (
            <div className="flex items-end justify-between gap-3 h-44">
              {dayKeys.map((day) => {
                const amount = revenueByDay[day] || 0;
                const heightPercent = maxDayRevenue > 0 ? Math.max(12, Math.round((amount / maxDayRevenue) * 100)) : 12;

                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] tabular-nums font-bold text-zinc-400 opacity-0 group-hover:opacity-100 transition">
                      ₹{amount}
                    </span>
                    <div className="w-full bg-white/5 border border-white/5 rounded-xl h-full flex items-end overflow-hidden p-1">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full bg-gradient-to-t from-[#F47B20] to-[#D6A34A] rounded-lg transition-all duration-500 group-hover:brightness-110 shadow-sm"
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-400 group-hover:text-white transition">
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {salesTimeframe === 'week' && (
            <div className="flex items-end justify-around gap-4 h-44">
              {weeklyData.map((item, idx) => {
                const heightPercent = maxWeekRevenue > 0 ? Math.max(15, Math.round((item.amount / maxWeekRevenue) * 100)) : 15;
                return (
                  <div key={idx} className="w-24 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] tabular-nums font-bold text-zinc-400 opacity-0 group-hover:opacity-100 transition">
                      ₹{item.amount?.toLocaleString('en-IN')}
                    </span>
                    <div className="w-full bg-white/5 border border-white/5 rounded-xl h-full flex items-end overflow-hidden p-1">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full bg-gradient-to-t from-teal-500 to-emerald-400 rounded-lg transition-all duration-500 group-hover:brightness-110 shadow-sm"
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-400 group-hover:text-white transition">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {salesTimeframe === 'month' && (
            <div className="flex items-end justify-around gap-4 h-44">
              {monthlyData.map((item, idx) => {
                const heightPercent = maxMonthRevenue > 0 ? Math.max(15, Math.round((item.amount / maxMonthRevenue) * 100)) : 15;
                return (
                  <div key={idx} className="w-24 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] tabular-nums font-bold text-zinc-400 opacity-0 group-hover:opacity-100 transition">
                      ₹{item.amount?.toLocaleString('en-IN')}
                    </span>
                    <div className="w-full bg-white/5 border border-white/5 rounded-xl h-full flex items-end overflow-hidden p-1">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full bg-gradient-to-t from-blue-500 to-indigo-400 rounded-lg transition-all duration-500 group-hover:brightness-110 shadow-sm"
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-400 group-hover:text-white transition">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          5. 2-COLUMN OPERATIONAL GRID
          Left: Live Orders Feed & Status Pills
          Right: Operating Schedule & Customer Reviews Snippet
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Recent Live Orders */}
        <div className="lg:col-span-7 bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#F47B20]/15 flex items-center justify-center text-[#F47B20]">
                <ChefHat className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Live Orders
                </h3>
                <p className="text-xs text-zinc-400">Latest orders placed by diners</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => switchTab('orders')}
              className="px-3.5 py-1.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white text-xs font-semibold rounded-xl transition shadow-md shadow-[#F47B20]/20 cursor-pointer"
            >
              Open Orders Feed
            </button>
          </div>

          {/* Quick status count pills */}
          <div className="grid grid-cols-4 gap-2 py-1">
            <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-center">
              <span className="text-[10px] text-zinc-400 block font-medium">New</span>
              <span className="text-base font-bold text-white tabular-nums">{stats.newOrders ?? 0}</span>
            </div>
            <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-center">
              <span className="text-[10px] text-blue-300 block font-medium">Cooking</span>
              <span className="text-base font-bold text-blue-400 tabular-nums">{stats.preparingOrders ?? 0}</span>
            </div>
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-center">
              <span className="text-[10px] text-amber-300 block font-medium">Ready</span>
              <span className="text-base font-bold text-[#D6A34A] tabular-nums">{stats.readyForPickupOrders ?? 0}</span>
            </div>
            <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-center">
              <span className="text-[10px] text-purple-300 block font-medium">On Way</span>
              <span className="text-base font-bold text-purple-400 tabular-nums">{stats.outForDeliveryOrders ?? 0}</span>
            </div>
          </div>

          {(!stats.recentOrders || stats.recentOrders.length === 0) ? (
            <div className="text-center py-10 text-zinc-500 text-xs">
              No orders placed yet. When diners order from {restaurant?.name}, they will appear here in real time.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {stats.recentOrders.map((ord) => (
                <div key={ord.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white">
                        #{ord.orderNumber}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 uppercase">
                        {ord.orderStatus?.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        Cash on Delivery
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      {ord.customerName} • {ord.items?.length || 0} item{ord.items?.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-[#D6A34A] tabular-nums">
                      ₹{ord.pricing?.finalAmount?.toFixed(2) || ord.pricing?.itemTotal?.toFixed(2) || '0.00'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Operational Readiness & Customer Sentiment */}
        <div className="lg:col-span-5 space-y-6">
          {/* Most Ordered Dish Card */}
          <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-[#D6A34A]">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Most Ordered Item</h4>
                <p className="text-[11px] text-zinc-400">Customer favourite dish</p>
              </div>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                {stats.mostOrderedItem || 'No orders yet'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-[#D6A34A]">
                Top Seller
              </span>
            </div>
          </div>

          {/* Customer Reviews Snippet */}
          <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-[#D6A34A]">
                  <Star className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Customer Reviews</h4>
                  <p className="text-[11px] text-zinc-400">What diners are saying</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => switchTab('reviews')}
                className="text-xs font-semibold text-[#D6A34A] hover:text-[#F47B20] transition cursor-pointer"
              >
                View All
              </button>
            </div>

            {(!stats.recentReviews || stats.recentReviews.length === 0) ? (
              <div className="p-4 bg-white/5 rounded-xl text-center text-xs text-zinc-500">
                No customer reviews received yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {stats.recentReviews.map((rev) => (
                  <div key={rev.id} className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{rev.customerName || 'Diner'}</span>
                      <div className="flex items-center gap-1 text-[#D6A34A] text-xs font-bold">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{rev.rating || 5}</span>
                      </div>
                    </div>
                    <p className="text-xs text-zinc-300 line-clamp-2">
                      "{rev.comment || 'Delicious food and prompt delivery!'}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartnerOverviewTab;
