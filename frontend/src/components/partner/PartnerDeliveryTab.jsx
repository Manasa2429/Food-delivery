import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  Bike,
  Clock,
  CheckCircle,
  AlertTriangle,
  Phone,
  MapPin,
  RefreshCw,
  User,
  ShoppingBag,
  DollarSign,
  PackageCheck,
  Printer,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Search,
  Timer,
  X
} from 'lucide-react';

export default function PartnerDeliveryTab({ restaurant, restaurantId, onOrderUpdated }) {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, WAITING, ON_THE_ROAD, DELIVERED, DELAYED
  const [actionInProgressId, setActionInProgressId] = useState(null);
  const [handoverModalOrder, setHandoverModalOrder] = useState(null);
  const [availablePartners, setAvailablePartners] = useState([]);

  useEffect(() => {
    if (!activeRestaurantId) return;
    fetchDeliveryData();

    // Auto-refresh delivery feed every 10 seconds
    const interval = setInterval(() => {
      fetchDeliveryData(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [activeRestaurantId]);

  const fetchDeliveryData = async (isBackground = false) => {
    if (!activeRestaurantId) return;
    if (!isBackground) setLoading(true);
    try {
      const [ordersRes, partnersRes] = await Promise.all([
        api.get(`/partner/restaurants/${activeRestaurantId}/orders`),
        api.get(`/partner/restaurants/${activeRestaurantId}/delivery-partners`).catch(() => ({ data: [] }))
      ]);

      if (ordersRes.data) {
        // Filter to only orders relevant to delivery & pickup
        const deliveryRelevant = ordersRes.data.filter((o) =>
          ['RESTAURANT_ACCEPTED', 'FOOD_READY', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(o.orderStatus)
        );
        setOrders(deliveryRelevant);
      }

      if (partnersRes?.data) {
        setAvailablePartners(partnersRes.data);
      }
    } catch (err) {
      console.error('Failed to load delivery hub data:', err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  // Helper to calculate elapsed minutes since food was marked ready
  const getMinutesSinceReady = (updatedAt) => {
    if (!updatedAt) return 0;
    return Math.floor((Date.now() - new Date(updatedAt).getTime()) / 60000);
  };

  // Flag orders waiting for pickup > 15 mins after restaurant acceptance
  const isPickupDelayed = (ord) => {
    if (ord.orderStatus !== 'RESTAURANT_ACCEPTED' && ord.orderStatus !== 'FOOD_READY') return false;
    const elapsed = getMinutesSinceReady(ord.restaurantAcceptedAt || ord.updatedAt || ord.createdAt);
    return elapsed > 15;
  };

  // Filter orders according to selected tab
  const filteredOrders = orders.filter((o) => {
    if (filter === 'ALL') return true;
    if (filter === 'WAITING') return (o.orderStatus === 'RESTAURANT_ACCEPTED' || o.orderStatus === 'FOOD_READY') && !o.deliveryPartnerName;
    if (filter === 'READY') return o.orderStatus === 'RESTAURANT_ACCEPTED' || o.orderStatus === 'FOOD_READY';
    if (filter === 'ON_THE_ROAD') return o.orderStatus === 'OUT_FOR_DELIVERY';
    if (filter === 'DELIVERED') return o.orderStatus === 'DELIVERED';
    if (filter === 'DELAYED') return isPickupDelayed(o);
    return true;
  });

  // KPI Counts
  const counts = {
    all: orders.length,
    waitingForPartner: orders.filter((o) => (o.orderStatus === 'RESTAURANT_ACCEPTED' || o.orderStatus === 'FOOD_READY') && !o.deliveryPartnerName).length,
    readyForHandover: orders.filter((o) => o.orderStatus === 'RESTAURANT_ACCEPTED' || o.orderStatus === 'FOOD_READY').length,
    onTheRoad: orders.filter((o) => o.orderStatus === 'OUT_FOR_DELIVERY').length,
    deliveredToday: orders.filter((o) => o.orderStatus === 'DELIVERED').length,
    delayedPickups: orders.filter((o) => isPickupDelayed(o)).length
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Bike className="w-5 h-5 text-[#F47B20]" />
            <span>Delivery & Pickup Hub</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Coordinate with delivery partners, confirm food handovers, and track Cash on Delivery (COD)
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDeliveryData(false)}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Deliveries</span>
        </button>
      </div>

      {/* Delayed Pickup Alert Banner if any order is delayed */}
      {counts.delayedPickups > 0 && (
        <div className="p-4 bg-amber-500/15 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 rounded-xl text-[#D6A34A] shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                {counts.delayedPickups} Order{counts.delayedPickups > 1 ? 's' : ''} Waiting for Pickup Longer than 10 Minutes!
              </h4>
              <p className="text-xs text-zinc-300 mt-0.5">
                Food is cooked and packed. Request a nearby driver or call assigned partners to expedite pickup.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilter('DELAYED')}
            className="px-4 py-2 bg-[#D6A34A] hover:bg-[#D6A34A]/90 text-black text-xs font-bold rounded-xl transition shrink-0 cursor-pointer self-start sm:self-auto"
          >
            View Delayed Orders
          </button>
        </div>
      )}

      {/* 4 Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Ready for Handover */}
        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Ready for Handover
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {counts.readyForHandover}
            </span>
            <p className="text-[11px] text-zinc-400 font-medium mt-1">
              Food packed and ready at counter
            </p>
          </div>
        </div>

        {/* Metric 2: Waiting for Driver */}
        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Waiting for Driver
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-[#D6A34A] flex items-center justify-center border border-amber-500/20">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-bold text-[#D6A34A] tabular-nums">
              {counts.waitingForPartner}
            </span>
            <p className="text-[11px] text-zinc-400 font-medium mt-1">
              Searching for nearby delivery partner
            </p>
          </div>
        </div>

        {/* Metric 3: Out for Delivery */}
        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              On the Road
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Bike className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-bold text-purple-400 tabular-nums">
              {counts.onTheRoad}
            </span>
            <p className="text-[11px] text-zinc-400 font-medium mt-1">
              Handed over and traveling to diners
            </p>
          </div>
        </div>

        {/* Metric 4: Completed Deliveries */}
        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Completed Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-bold text-teal-400 tabular-nums">
              {counts.deliveredToday}
            </span>
            <p className="text-[11px] text-zinc-400 font-medium mt-1">
              Delivered and COD cash collected
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex flex-wrap items-center gap-1.5 pb-1">
        {[
          { id: 'ALL', label: 'All Deliveries', count: counts.all },
          { id: 'READY', label: 'Ready for Pickup', count: counts.readyForHandover },
          { id: 'WAITING', label: 'Waiting for Driver', count: counts.waitingForPartner },
          { id: 'ON_THE_ROAD', label: 'On the Road', count: counts.onTheRoad },
          { id: 'DELIVERED', label: 'Completed Deliveries', count: counts.deliveredToday },
          { id: 'DELAYED', label: 'Delayed Pickups', count: counts.delayedPickups, alert: counts.delayedPickups > 0 }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              filter === tab.id
                ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white shadow-md shadow-[#F47B20]/20 font-bold'
                : tab.alert
                ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                filter === tab.id
                  ? 'bg-black/30 text-white'
                  : tab.alert
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-white/10 text-zinc-300'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Orders Grid / List */}
      {loading ? (
        <div className="text-center py-16 text-zinc-500 text-xs flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
          <span>Synchronizing delivery status...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-[#18181f]/80 rounded-2xl p-12 text-center border border-white/10 shadow-lg space-y-3">
          <Bike className="w-12 h-12 text-zinc-600 mx-auto" />
          <h3 className="font-bold text-sm text-white">No deliveries matching filter</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            {filter === 'ALL'
              ? 'No active food deliveries currently. When dishes are marked ready for pickup in the Live Orders feed, they will appear here.'
              : `No orders currently found under "${filter.replace('_', ' ')}".`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const isActing = actionInProgressId === ord.id;
            const delayed = isPickupDelayed(ord);
            const minutesReady = getMinutesSinceReady(ord.updatedAt || ord.createdAt);

            return (
              <div
                key={ord.id}
                className={`bg-[#18181f]/90 rounded-2xl p-5 sm:p-6 border transition shadow-lg space-y-4 ${
                  delayed
                    ? 'border-amber-500/60 ring-1 ring-amber-500/30 bg-amber-500/[0.02]'
                    : ord.orderStatus === 'FOOD_READY'
                    ? 'border-emerald-500/40'
                    : 'border-white/10'
                }`}
              >
                {/* Delayed Pickup Alert */}
                {delayed && (
                  <div className="p-3 bg-amber-500/15 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>
                        <strong>Delayed Pickup:</strong> Food has been waiting for {minutesReady} minutes without driver handover.
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-[#D6A34A] shrink-0">
                      Late Handover
                    </span>
                  </div>
                )}

                {/* Card Header: Order Number, Ready Time, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-bold text-white tabular-nums tracking-tight">
                      #{ord.orderNumber}
                    </span>

                    {ord.orderStatus === 'RESTAURANT_ACCEPTED' || ord.orderStatus === 'FOOD_READY' ? (
                      <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <PackageCheck className="w-3 h-3" />
                        Waiting for Partner Pickup
                      </span>
                    ) : ord.orderStatus === 'OUT_FOR_DELIVERY' ? (
                      <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <Bike className="w-3 h-3" />
                        Out with Delivery Partner
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Delivered
                      </span>
                    )}

                    <span className="text-xs text-zinc-400 flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      Ready for {minutesReady} mins
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-base font-bold text-[#D6A34A] tabular-nums block mt-0.5">
                        ₹{ord.pricing?.finalAmount?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2-Column Delivery Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {/* Left Column (6 cols): Delivery Partner Details */}
                  <div className="md:col-span-6 space-y-3 text-xs">
                    <span className="font-bold text-zinc-300 block uppercase tracking-wider text-[11px]">
                      Delivery Partner Status
                    </span>

                    {ord.deliveryPartnerName ? (
                      <div className="p-4 bg-purple-500/10 rounded-2xl border border-purple-500/20 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-white font-bold text-sm">
                            <Bike className="w-4 h-4 text-purple-400" />
                            <span>{ord.deliveryPartnerName}</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            ⭐ {ord.deliveryPartnerRating || '4.9'}
                          </span>
                        </div>

                        <div className="space-y-1 text-zinc-300">
                          <p className="flex items-center gap-1.5 text-purple-200">
                            <span>Vehicle:</span>
                            <strong>{ord.deliveryPartnerVehicle || 'Two Wheeler'}</strong>
                          </p>
                          {ord.deliveryPartnerPhone && (
                            <p className="flex items-center gap-1.5">
                              <span>Phone:</span>
                              <a
                                href={`tel:${ord.deliveryPartnerPhone}`}
                                className="text-white font-bold hover:underline flex items-center gap-1 text-purple-300"
                              >
                                <Phone className="w-3 h-3" />
                                {ord.deliveryPartnerPhone}
                              </a>
                            </p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-purple-500/20 flex items-center gap-2 text-[11px] text-purple-300">
                          <CheckCircle className="w-3.5 h-3.5 text-purple-400" />
                          <span>
                            {ord.orderStatus === 'RESTAURANT_ACCEPTED' || ord.orderStatus === 'FOOD_READY'
                              ? 'Partner assigned and heading to restaurant for pickup.'
                              : 'Food picked up. Delivery partner is on the way to customer.'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                        <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>Automatic Dispatch in Progress</span>
                        </div>
                        <p className="text-zinc-400 text-xs">
                          FoodWala is automatically finding and dispatching the nearest online delivery partner.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right Column (6 cols): Customer Destination & Dishes Handover */}
                  <div className="md:col-span-6 space-y-3 text-xs">
                    <span className="font-bold text-zinc-300 block uppercase tracking-wider text-[11px]">
                      Customer & Package Summary
                    </span>

                    <div className="p-3.5 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-white font-bold">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-[#F47B20]" />
                          <span>{ord.customerName}</span>
                        </div>
                        {ord.customerPhone && (
                          <span className="text-zinc-400 font-normal">
                            📞 {ord.customerPhone}
                          </span>
                        )}
                      </div>

                      {ord.deliveryAddress && (
                        <div className="flex items-start gap-2 text-zinc-300 pt-1 border-t border-white/5">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">
                            {ord.deliveryAddress.street}, {ord.deliveryAddress.city}
                          </span>
                        </div>
                      )}

                      {/* Items Package summary */}
                      <div className="pt-2 border-t border-white/5">
                        <span className="text-zinc-400 font-semibold block mb-1">
                          Packages to Handover ({ord.items?.length || 0} item{ord.items?.length > 1 ? 's' : ''}):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ord.items?.map((it, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/5 text-[11px] text-zinc-300 font-medium"
                            >
                              <strong>{it.quantity}x</strong> {it.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Handover Action & COD reminder */}
                <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-zinc-300 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      Cash to Collect from Customer: <strong className="text-white">₹{ord.pricing?.finalAmount?.toFixed(2) || '0.00'}</strong> (COD)
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    {(ord.orderStatus === 'RESTAURANT_ACCEPTED' || ord.orderStatus === 'FOOD_READY') && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-300 text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Partner will confirm pickup upon arrival</span>
                      </span>
                    )}

                    {ord.orderStatus === 'OUT_FOR_DELIVERY' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
                        <Bike className="w-3.5 h-3.5" />
                        <span>Out for Delivery with Partner</span>
                      </span>
                    )}

                    {ord.orderStatus === 'DELIVERED' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-300 text-xs font-bold">
                        <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                        <span>Delivered ({ord.paymentStatus === 'COMPLETED' ? 'COD Collected' : ord.paymentStatus || 'Completed'})</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
