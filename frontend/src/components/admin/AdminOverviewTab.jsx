import React, { useState } from 'react';
import {
  Store,
  Bike,
  Package,
  TrendingUp,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Activity,
  Radio,
  Clock,
  Sparkles,
  Server,
  FileCheck,
  Users,
  Search,
  RefreshCw,
  ShoppingBag,
  Eye,
  CheckCircle,
  HelpCircle,
  ChevronRight,
  Building2,
  Truck
} from 'lucide-react';

export default function AdminOverviewTab({
  stats,
  orders = [],
  restaurants = [],
  deliveryPartners = [],
  customers = [],
  supportTickets = [],
  onNavigateTab,
  onRefresh
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    if (onRefresh) await onRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Helper to check if a date string is today
  const isDateToday = (dateStr) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  // --- Dynamic Calculations with fallback to backend stats ---
  const totalOrders = orders.length > 0 ? orders.length : (stats?.totalOrders ?? 0);
  const totalRevenue = orders.length > 0
    ? orders.reduce((sum, o) => sum + (o.pricing?.finalAmount || 0), 0)
    : (stats?.totalRevenue ?? 0.0);
  const platformCommission = (totalRevenue * 0.15);
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : (stats?.avgOrderValue ?? 0);

  // Today's stats
  const todayOrdersList = orders.filter(o => isDateToday(o.createdAt));
  const todayOrders = todayOrdersList.length > 0 ? todayOrdersList.length : (stats?.todayOrders ?? 0);
  const todayRevenue = todayOrdersList.length > 0
    ? todayOrdersList.reduce((sum, o) => sum + (o.pricing?.finalAmount || 0), 0)
    : (stats?.todayRevenue ?? 0.0);
  const todayCompletedOrders = orders.filter(o => o.orderStatus === 'DELIVERED' && isDateToday(o.createdAt)).length || (stats?.todayCompletedOrders ?? 0);
  
  // Orders by status
  const activeOrders = orders.filter(o =>
    ['PLACED', 'CONFIRMED', 'PREPARING', 'FOOD_READY', 'OUT_FOR_DELIVERY', 'REACHED_RESTAURANT'].includes(o.orderStatus)
  ).length || (stats?.activeOrders ?? 0);
  const deliveredOrders = orders.filter(o => o.orderStatus === 'DELIVERED').length || (stats?.todayCompletedOrders ?? 0);
  const cancelledOrders = orders.filter(o => o.orderStatus === 'CANCELLED').length || (stats?.cancelledOrders ?? 0);

  // Restaurants
  const totalRestaurants = restaurants.length > 0 ? restaurants.length : (stats?.totalRestaurants ?? 0);
  const openRestaurants = restaurants.filter(r => r.isOpen).length;
  const pendingRestaurantsList = restaurants.filter(r =>
    r.verificationStatus === 'PENDING_VERIFICATION' ||
    r.approvalStatus === 'PENDING' ||
    r.approvalStatus === 'CLAIM_PENDING'
  );
  const pendingRestApprovals = pendingRestaurantsList.length > 0 ? pendingRestaurantsList.length : (stats?.pendingRestaurantApprovals ?? 0);

  // Delivery Partners
  const totalDeliveryPartners = deliveryPartners.length > 0 ? deliveryPartners.length : (stats?.totalDeliveryPartners ?? 0);
  const onlineDeliveryPartners = deliveryPartners.filter(p =>
    p.isOnline || p.dutyStatus === 'AVAILABLE' || p.dutyStatus === 'ON_DELIVERY'
  ).length || (stats?.onlineDeliveryPartners ?? 0);
  const pendingPartnersList = deliveryPartners.filter(p =>
    p.documentStatus === 'PENDING_VERIFICATION' || p.documentStatus === 'PENDING'
  );
  const pendingPartnerApprovals = pendingPartnersList.length > 0 ? pendingPartnersList.length : (stats?.pendingPartnerApprovals ?? 0);

  // Customers
  const totalCustomers = customers.length > 0 ? customers.length : (stats?.totalCustomers ?? 0);
  const activeCustomers = customers.filter(c => c.status === 'ACTIVE').length || totalCustomers;

  // Cash on Delivery metrics
  const cashCollected = orders
    .filter(o => o.paymentStatus === 'COMPLETED')
    .reduce((sum, o) => sum + (o.pricing?.finalAmount || 0), 0) || (stats?.cashCollected ?? 0.0);
  const cashWaitingToBeCollected = orders
    .filter(o => o.paymentStatus !== 'COMPLETED' && o.orderStatus !== 'CANCELLED')
    .reduce((sum, o) => sum + (o.pricing?.finalAmount || 0), 0) || (stats?.cashWaitingToBeCollected ?? 0.0);
  
  // Problems to check
  const openSupportTickets = supportTickets.filter(t => t.status === 'OPEN').length || (stats?.openSupportTickets ?? 0);
  const cancelledAfterCollection = orders.filter(o => o.orderStatus === 'CANCELLED' && o.paymentStatus === 'COMPLETED').length;
  const problemsToCheckCount = openSupportTickets + cancelledAfterCollection;

  // Status badge helper
  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-[10px] font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md text-[10px] font-semibold flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      case 'OUT_FOR_DELIVERY':
        return (
          <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md text-[10px] font-semibold flex items-center gap-1">
            <Bike className="w-3 h-3" /> On the Way
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[10px] font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3" /> {status || 'In Progress'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. TOP SUMMARY BANNER WITH REFRESH (Simple English)
          ========================================================================= */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141418] border border-white/10 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-40 bg-gradient-to-bl from-[#D6A34A]/15 via-transparent to-transparent pointer-events-none rounded-tr-2xl" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-purple-400" />
                Admin Dashboard
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                System Live
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              FoodWala Admin Dashboard
            </h2>
            <p className="text-xs text-zinc-400 font-normal">
              Complete platform summary: orders, registered restaurants, delivery partners, and cash collections
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <button
              onClick={handleRefreshClick}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/90 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#F47B20]' : ''}`} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh Data'}</span>
            </button>

            <div className="text-right pl-3 border-l border-white/10">
              <span className="text-[11px] text-zinc-400 block font-medium">Total Order Value</span>
              <span className="text-xl sm:text-2xl font-bold text-[#D6A34A] tabular-nums">
                ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. PRIORITY ACTION ALERTS (Clickable Shortcuts)
          ========================================================================= */}
      {(pendingRestApprovals > 0 || pendingPartnerApprovals > 0 || openSupportTickets > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Alert 1: Restaurant Approvals */}
          <div
            onClick={() => onNavigateTab('restaurants')}
            className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
              pendingRestApprovals > 0
                ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/50'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block">
                  {pendingRestApprovals} {pendingRestApprovals === 1 ? 'Restaurant' : 'Restaurants'} Waiting for Approval
                </span>
                <span className="text-[10px] text-amber-300">Food license & details check</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0" />
          </div>

          {/* Alert 2: Delivery Partner Verifications */}
          <div
            onClick={() => onNavigateTab('delivery')}
            className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
              pendingPartnerApprovals > 0
                ? 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500/50'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
                <Bike className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block">
                  {pendingPartnerApprovals} {pendingPartnerApprovals === 1 ? 'Partner' : 'Partners'} Waiting for Approval
                </span>
                <span className="text-[10px] text-blue-300">Driving license & vehicle check</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
          </div>

          {/* Alert 3: Support Complaints */}
          <div
            onClick={() => onNavigateTab('platform')}
            className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
              openSupportTickets > 0
                ? 'bg-rose-500/10 border-rose-500/30 hover:border-rose-500/50'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400 flex-shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block">
                  {openSupportTickets} {openSupportTickets === 1 ? 'Complaint' : 'Complaints'} Waiting for Review
                </span>
                <span className="text-[10px] text-rose-300">Customer and order help requests</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-rose-400 flex-shrink-0" />
          </div>
        </div>
      )}

      {/* =========================================================================
          3. CATEGORY A: PLATFORM SUMMARY (4 CARDS)
          ========================================================================= */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#F47B20]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/60">Platform Summary</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {/* Card 1: Total Orders */}
          <div
            onClick={() => onNavigateTab('orders')}
            className="p-4 sm:p-5 rounded-2xl bg-[#141418] border border-white/10 hover:border-[#F47B20]/40 transition group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-zinc-400 font-medium">Total Orders</span>
              <div className="w-8 h-8 rounded-xl bg-[#F47B20]/15 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Package className="w-4 h-4 text-[#F47B20]" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
              {totalOrders.toLocaleString()}
            </div>
            <p className="text-[11px] text-zinc-500 pt-1 group-hover:text-[#F47B20] transition-colors flex items-center gap-1">
              <span>View all orders</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </div>

          {/* Card 2: Total Order Value */}
          <div
            onClick={() => onNavigateTab('finance')}
            className="p-4 sm:p-5 rounded-2xl bg-[#141418] border border-white/10 hover:border-[#D6A34A]/40 transition group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-zinc-400 font-medium">Total Order Value</span>
              <div className="w-8 h-8 rounded-xl bg-[#D6A34A]/15 flex items-center justify-center group-hover:scale-110 transition-transform">
                <DollarSign className="w-4 h-4 text-[#D6A34A]" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#D6A34A] tabular-nums tracking-tight">
              ₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-zinc-500 pt-1 group-hover:text-[#D6A34A] transition-colors flex items-center gap-1">
              <span>View earnings</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </div>

          {/* Card 3: Platform Commission (15%) */}
          <div
            onClick={() => onNavigateTab('finance')}
            className="p-4 sm:p-5 rounded-2xl bg-[#141418] border border-white/10 hover:border-emerald-500/40 transition group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-zinc-400 font-medium">Platform Commission (15%)</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums tracking-tight">
              ₹{platformCommission.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-zinc-500 pt-1 group-hover:text-emerald-400 transition-colors flex items-center gap-1">
              <span>FoodWala earnings</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </div>

          {/* Card 4: Average Order Amount */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#141418] border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-zinc-400 font-medium">Average Order Amount</span>
              <div className="w-8 h-8 rounded-xl bg-teal-500/15 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-teal-400" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
              ₹{avgOrderValue.toLocaleString()}
            </div>
            <p className="text-[11px] text-zinc-500 pt-1">
              Average spent per customer order
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. CATEGORY B: TODAY'S ACTIVITY (5 CARDS)
          ========================================================================= */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-blue-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/60">Today's Real-Time Activity</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Card 5: Today's Orders */}
          <div className="p-4 rounded-2xl bg-[#141418] border border-white/10">
            <span className="text-[11px] text-zinc-400 font-medium block">Today's Orders</span>
            <div className="text-xl font-bold text-white tabular-nums mt-1">
              {todayOrders}
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Placed today</p>
          </div>

          {/* Card 6: Today's Order Value */}
          <div className="p-4 rounded-2xl bg-[#141418] border border-white/10">
            <span className="text-[11px] text-zinc-400 font-medium block">Today's Value</span>
            <div className="text-xl font-bold text-[#D6A34A] tabular-nums mt-1">
              ₹{todayRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Gross order value today</p>
          </div>

          {/* Card 7: Orders Being Delivered */}
          <div
            onClick={() => onNavigateTab('orders')}
            className="p-4 rounded-2xl bg-[#141418] border border-purple-500/30 hover:border-purple-500/60 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-purple-300 font-medium">Being Delivered</span>
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            </div>
            <div className="text-xl font-bold text-purple-400 tabular-nums mt-1">
              {activeOrders}
            </div>
            <p className="text-[10px] text-purple-300/70 mt-1">Cooking or on the way</p>
          </div>

          {/* Card 8: Delivered Today */}
          <div className="p-4 rounded-2xl bg-[#141418] border border-white/10">
            <span className="text-[11px] text-zinc-400 font-medium block">Delivered Today</span>
            <div className="text-xl font-bold text-emerald-400 tabular-nums mt-1">
              {todayCompletedOrders}
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Successfully delivered</p>
          </div>

          {/* Card 9: Cancelled Orders Today */}
          <div className="p-4 rounded-2xl bg-[#141418] border border-white/10">
            <span className="text-[11px] text-zinc-400 font-medium block">Cancelled Orders</span>
            <div className="text-xl font-bold text-rose-400 tabular-nums mt-1">
              {cancelledOrders}
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Cancelled by user/store</p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          5. CATEGORY C: PARTNERS & CUSTOMERS (8 CARDS)
          ========================================================================= */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#D6A34A]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/60">Restaurants, Partners & Customers</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3.5">
          {/* Card 10: Registered Restaurants */}
          <div
            onClick={() => onNavigateTab('restaurants')}
            className="p-3.5 rounded-xl bg-[#141418] border border-white/10 hover:border-[#D6A34A]/40 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400 font-medium">Registered Restaurants</span>
              <Store className="w-3.5 h-3.5 text-[#D6A34A]" />
            </div>
            <div className="text-lg font-bold text-white tabular-nums">{totalRestaurants}</div>
            <p className="text-[10px] text-zinc-500">All joined kitchens</p>
          </div>

          {/* Card 11: Open Restaurants */}
          <div
            onClick={() => onNavigateTab('restaurants')}
            className="p-3.5 rounded-xl bg-[#141418] border border-white/10 hover:border-emerald-500/40 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400 font-medium">Open for Orders</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="text-lg font-bold text-emerald-400 tabular-nums">{openRestaurants}</div>
            <p className="text-[10px] text-zinc-500">Kitchens currently online</p>
          </div>

          {/* Card 12: Restaurants Waiting Approval */}
          <div
            onClick={() => onNavigateTab('restaurants')}
            className={`p-3.5 rounded-xl border transition cursor-pointer ${
              pendingRestApprovals > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-[#141418] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-amber-300 font-medium">Pending Approval</span>
              <FileCheck className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-lg font-bold text-amber-300 tabular-nums">{pendingRestApprovals}</div>
            <p className="text-[10px] text-zinc-400">Needs document check</p>
          </div>

          {/* Card 13: Registered Delivery Partners */}
          <div
            onClick={() => onNavigateTab('delivery')}
            className="p-3.5 rounded-xl bg-[#141418] border border-white/10 hover:border-blue-500/40 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400 font-medium">Delivery Partners</span>
              <Bike className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-lg font-bold text-white tabular-nums">{totalDeliveryPartners}</div>
            <p className="text-[10px] text-zinc-500">Total registered riders</p>
          </div>

          {/* Card 14: Online Delivery Partners */}
          <div
            onClick={() => onNavigateTab('delivery')}
            className="p-3.5 rounded-xl bg-[#141418] border border-white/10 hover:border-blue-500/40 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400 font-medium">Partners on Duty</span>
              <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
            </div>
            <div className="text-lg font-bold text-blue-400 tabular-nums">{onlineDeliveryPartners}</div>
            <p className="text-[10px] text-zinc-500">Available to deliver</p>
          </div>

          {/* Card 15: Partners Waiting Approval */}
          <div
            onClick={() => onNavigateTab('delivery')}
            className={`p-3.5 rounded-xl border transition cursor-pointer ${
              pendingPartnerApprovals > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-[#141417] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-amber-300 font-medium">Partners Waiting</span>
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-lg font-bold text-amber-300 tabular-nums">{pendingPartnerApprovals}</div>
            <p className="text-[10px] text-zinc-400">Needs rider check</p>
          </div>

          {/* Card 16: Total Customers */}
          <div
            onClick={() => onNavigateTab('customers')}
            className="p-3.5 rounded-xl bg-[#141418] border border-white/10 hover:border-[#F47B20]/40 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Customers</span>
              <Users className="w-3.5 h-3.5 text-[#F47B20]" />
            </div>
            <div className="text-lg font-bold text-white tabular-nums">{totalCustomers}</div>
            <p className="text-[10px] text-zinc-500">Registered accounts</p>
          </div>

          {/* Card 17: Active Customers */}
          <div
            onClick={() => onNavigateTab('customers')}
            className="p-3.5 rounded-xl bg-[#141418] border border-white/10 hover:border-emerald-500/40 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400 font-medium">Active Accounts</span>
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-lg font-bold text-emerald-400 tabular-nums">{activeCustomers}</div>
            <p className="text-[10px] text-zinc-500">Unrestricted users</p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          6. CATEGORY D: CASH ON DELIVERY COLLECTION CHECK (3 CARDS)
          ========================================================================= */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/60">Cash on Delivery (COD) Collection Check</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Card 18: Cash Collected */}
          <div
            onClick={() => onNavigateTab('finance')}
            className="p-4 rounded-2xl bg-[#141418] border border-emerald-500/30 hover:border-emerald-500/50 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 font-medium">Cash Collected</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Paid at Doorstep
              </span>
            </div>
            <div className="text-2xl font-bold text-emerald-400 tabular-nums">
              ₹{cashCollected.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              Cash received by delivery partners
            </p>
          </div>

          {/* Card 19: Cash Waiting to be Collected */}
          <div
            onClick={() => onNavigateTab('finance')}
            className="p-4 rounded-2xl bg-[#141418] border border-amber-500/30 hover:border-amber-500/50 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 font-medium">Cash to be Collected</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Pending Delivery
              </span>
            </div>
            <div className="text-2xl font-bold text-amber-400 tabular-nums">
              ₹{cashWaitingToBeCollected.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              Cash to be collected when food is delivered
            </p>
          </div>

          {/* Card 20: Problems to Check */}
          <div
            onClick={() => onNavigateTab(openSupportTickets > 0 ? 'platform' : 'orders')}
            className={`p-4 rounded-2xl border transition cursor-pointer ${
              problemsToCheckCount > 0
                ? 'bg-rose-500/10 border-rose-500/30 hover:border-rose-500/50'
                : 'bg-[#141417] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 font-medium">Problems to Check</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                problemsToCheckCount > 0 ? 'bg-rose-500/20 text-rose-300' : 'bg-white/10 text-zinc-400'
              }`}>
                {problemsToCheckCount > 0 ? 'Attention Needed' : 'All Clear'}
              </span>
            </div>
            <div className={`text-2xl font-bold tabular-nums ${problemsToCheckCount > 0 ? 'text-rose-400' : 'text-white'}`}>
              {problemsToCheckCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {openSupportTickets > 0 ? `${openSupportTickets} customer tickets open` : 'No cash or order discrepancies'}
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          7. RESPONSIVE VISUAL SVG CHARTS (Order Status & Activity Curve)
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart A: Order Status Distribution (SVG Donut & Bar breakdown) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141418] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#F47B20]/10 text-[#F47B20]">
                <Activity className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-white">Order Status Distribution</h3>
            </div>
            <span className="text-xs text-zinc-400 font-medium">{totalOrders} Total Orders</span>
          </div>

          {/* SVG Multi-segment Donut Graphic */}
          <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
            <div className="relative w-36 h-36 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                {/* Segment: Delivered (Emerald) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="12"
                  strokeDasharray={`${totalOrders > 0 ? (deliveredOrders / totalOrders) * 238 : 0} 238`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                />
                {/* Segment: In-Flight (Purple) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#A855F7"
                  strokeWidth="12"
                  strokeDasharray={`${totalOrders > 0 ? (activeOrders / totalOrders) * 238 : 0} 238`}
                  strokeDashoffset={`${totalOrders > 0 ? -((deliveredOrders / totalOrders) * 238) : 0}`}
                  strokeLinecap="round"
                />
                {/* Segment: Cancelled (Rose) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#F43F5E"
                  strokeWidth="12"
                  strokeDasharray={`${totalOrders > 0 ? (cancelledOrders / totalOrders) * 238 : 0} 238`}
                  strokeDashoffset={`${totalOrders > 0 ? -(((deliveredOrders + activeOrders) / totalOrders) * 238) : 0}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-bold text-white tabular-nums">{totalOrders}</span>
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Orders</span>
              </div>
            </div>

            {/* Legend Breakdown */}
            <div className="flex-1 w-full space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-zinc-300">Delivered Successfully</span>
                </div>
                <span className="font-bold text-white tabular-nums">{deliveredOrders}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                  <span className="text-zinc-300">Active / Delivering</span>
                </div>
                <span className="font-bold text-white tabular-nums">{activeOrders}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="text-zinc-300">Cancelled Orders</span>
                </div>
                <span className="font-bold text-white tabular-nums">{cancelledOrders}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart B: Order Activity Trend (Responsive SVG Curve) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141418] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#D6A34A]/10 text-[#D6A34A]">
                <TrendingUp className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-white">Daily Order Volume Trend</h3>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${totalOrders > 0 ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
              {totalOrders > 0 ? 'Live Flow' : '0 Orders Today'}
            </span>
          </div>

          <div className="py-2">
            <div className="w-full h-36">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 300 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F47B20" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#F47B20" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal reference gridlines */}
                <line x1="0" y1="25" x2="300" y2="25" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                <line x1="0" y1="50" x2="300" y2="50" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                <line x1="0" y1="75" x2="300" y2="75" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />

                {/* Area under curve if orders exist */}
                {totalOrders > 0 ? (
                  <>
                    <path
                      d="M 0 85 Q 50 70, 100 60 T 200 40 T 300 20 L 300 100 L 0 100 Z"
                      fill="url(#chartGradient)"
                    />
                    <path
                      d="M 0 85 Q 50 70, 100 60 T 200 40 T 300 20"
                      fill="none"
                      stroke="#F47B20"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="0" cy="85" r="4" fill="#141418" stroke="#F47B20" strokeWidth="2" />
                    <circle cx="100" cy="60" r="4" fill="#141418" stroke="#F47B20" strokeWidth="2" />
                    <circle cx="200" cy="40" r="4" fill="#141418" stroke="#F47B20" strokeWidth="2" />
                    <circle cx="300" cy="20" r="5" fill="#F47B20" stroke="#FFFFFF" strokeWidth="2" />
                  </>
                ) : (
                  <>
                    <line x1="0" y1="90" x2="300" y2="90" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="4 4" />
                    <text x="150" y="55" fill="rgba(255,255,255,0.35)" fontSize="10" textAnchor="middle">
                      No order volume recorded in MongoDB yet today
                    </text>
                  </>
                )}
              </svg>
            </div>

            {/* Time labels */}
            <div className="flex justify-between text-[10px] text-zinc-500 pt-2 font-mono">
              <span>Morning (9 AM)</span>
              <span>Lunch (1 PM)</span>
              <span>Evening (6 PM)</span>
              <span>Dinner (9 PM)</span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          8. RECENT ORDERS LIVE TABLE (Real Database Records)
          ========================================================================= */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141418] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#F47B20]/10 text-[#F47B20]">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white">Recent Orders</h3>
          </div>
          <button
            onClick={() => onNavigateTab('orders')}
            className="text-xs text-[#F47B20] hover:text-[#ea580c] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>View All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-white/50 border-b border-white/10 uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-3">Order Number</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Restaurant</th>
                <th className="py-2.5 px-3">Delivery Partner</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-white/40">
                    No orders have been placed yet. New orders will appear here automatically.
                  </td>
                </tr>
              ) : (
                orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-white">
                      {order.orderNumber || order.id}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-300 font-medium">
                      {order.customerName || 'Customer'}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-300">
                      {order.restaurantName || 'Restaurant'}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400">
                      {order.deliveryPartnerName || <span className="italic opacity-60">Not assigned</span>}
                    </td>
                    <td className="py-2.5 px-3">
                      {getStatusBadge(order.orderStatus)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-white tabular-nums">
                      ₹{(order.pricing?.finalAmount || 0).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onNavigateTab('orders')}
                        className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition cursor-pointer text-[11px]"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          9. RECENT REGISTRATIONS & APPROVALS (Split Cards)
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Pending Restaurants */}
        <div className="p-5 rounded-2xl bg-[#141418] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[#D6A34A]" />
              <span>Restaurants Waiting for Approval ({pendingRestaurantsList.length})</span>
            </h4>
            <button
              onClick={() => onNavigateTab('restaurants')}
              className="text-[11px] text-[#D6A34A] hover:underline font-semibold cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="space-y-2">
            {pendingRestaurantsList.length === 0 ? (
              <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center text-xs text-zinc-500">
                All restaurant registrations are reviewed and up to date.
              </div>
            ) : (
              pendingRestaurantsList.slice(0, 3).map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{r.name}</div>
                    <div className="text-[11px] text-zinc-400">{r.address || 'Bengaluru'} • FSSAI: {r.fssaiLicenseNumber || 'Pending'}</div>
                  </div>
                  <button
                    onClick={() => onNavigateTab('restaurants')}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 font-semibold text-[11px] cursor-pointer"
                  >
                    Check
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Pending Delivery Partners */}
        <div className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 text-blue-400" />
              <span>Delivery Partners Waiting for Approval ({pendingPartnersList.length})</span>
            </h4>
            <button
              onClick={() => onNavigateTab('delivery')}
              className="text-[11px] text-blue-400 hover:underline font-semibold cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="space-y-2">
            {pendingPartnersList.length === 0 ? (
              <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center text-xs text-zinc-500">
                All delivery partner applications are reviewed and approved.
              </div>
            ) : (
              pendingPartnersList.slice(0, 3).map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[11px] text-zinc-400">{p.phone} • {p.vehicleModel || p.vehicleType || 'Motorbike'} ({p.vehicleNumber || 'Pending'})</div>
                  </div>
                  <button
                    onClick={() => onNavigateTab('delivery')}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/20 font-semibold text-[11px] cursor-pointer"
                  >
                    Check
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
