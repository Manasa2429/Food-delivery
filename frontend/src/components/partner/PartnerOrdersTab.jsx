import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  Bell,
  Clock,
  CheckCircle,
  XCircle,
  ChefHat,
  Bike,
  Phone,
  MapPin,
  RefreshCw,
  AlertTriangle,
  FileText,
  User,
  ShoppingBag,
  ArrowRight,
  Eye,
  X,
  Printer,
  DollarSign,
  PackageCheck,
  Flame,
  Timer
} from 'lucide-react';

const PartnerOrdersTab = ({ restaurant, restaurantId, onOrderUpdated }) => {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ORDER_PLACED'); // Strictly 3 sections: ORDER_PLACED, RESTAURANT_ACCEPTED, FOOD_PICKED_UP
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [rejectModalOrder, setRejectModalOrder] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const prepTimeMin = restaurant?.prepTimeMin || 25;

  useEffect(() => {
    if (!activeRestaurantId) return;
    fetchOrders();

    // Polling every 5 seconds for real-time kitchen feed
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeRestaurantId]);

  const fetchOrders = async (isBackground = false) => {
    if (!activeRestaurantId) return;
    if (!isBackground) setLoading(true);
    try {
      const res = await api.get(`/partner/restaurants/${activeRestaurantId}/orders`);
      if (res.data) {
        setAllOrders(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch restaurant orders:', err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  const handleAction = async (orderId, action, reason = '') => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/partner/restaurants/${activeRestaurantId}/orders/${orderId}/status`, {
        action,
        reason
      });
      await fetchOrders(false);
      if (onOrderUpdated) onOrderUpdated();
      setRejectModalOrder(null);
      setRejectReason('');
    } catch (err) {
      console.error('Failed to update order status:', err);
      alert(err.response?.data?.message || 'Could not update order status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Helper to determine if an order is taking longer than expected
  const isOrderDelayed = (ord) => {
    if (!ord.createdAt) return false;
    const activeStatuses = ['ORDER_PLACED', 'RESTAURANT_ACCEPTED', 'PREPARING'];
    if (!activeStatuses.includes(ord.orderStatus)) return false;
    const elapsedMins = Math.floor((Date.now() - new Date(ord.createdAt).getTime()) / 60000);
    return elapsedMins > prepTimeMin;
  };

  const getElapsedMinutes = (createdAt) => {
    if (!createdAt) return 0;
    return Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
  };

  // Filter orders strictly into the 3 required restaurant order sections:
  // 1. NEW ORDERS (ORDER_PLACED)
  // 2. ACCEPTED ORDERS (RESTAURANT_ACCEPTED, PREPARING, FOOD_READY - not yet picked up)
  // 3. FOOD PICKED UP (OUT_FOR_DELIVERY, DELIVERED)
  const filteredOrders = allOrders.filter((ord) => {
    if (filterStatus === 'ORDER_PLACED') {
      return ord.orderStatus === 'ORDER_PLACED';
    }
    if (filterStatus === 'RESTAURANT_ACCEPTED') {
      return ['RESTAURANT_ACCEPTED', 'PREPARING', 'FOOD_READY'].includes(ord.orderStatus);
    }
    if (filterStatus === 'FOOD_PICKED_UP') {
      return ord.orderStatus === 'OUT_FOR_DELIVERY' || ord.orderStatus === 'DELIVERED';
    }
    return false;
  });

  // Calculate counts for the 3 sections
  const orderCounts = {
    new: allOrders.filter((o) => o.orderStatus === 'ORDER_PLACED').length,
    accepted: allOrders.filter((o) => ['RESTAURANT_ACCEPTED', 'PREPARING', 'FOOD_READY'].includes(o.orderStatus)).length,
    pickedUp: allOrders.filter((o) => o.orderStatus === 'OUT_FOR_DELIVERY' || o.orderStatus === 'DELIVERED').length,
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ORDER_PLACED':
        return (
          <span className="px-2.5 py-0.5 bg-amber-500/20 text-[#D6A34A] border border-amber-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D6A34A] animate-ping" />
            New Order Waiting
          </span>
        );
      case 'RESTAURANT_ACCEPTED':
      case 'PREPARING':
      case 'FOOD_READY':
        return (
          <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <ChefHat className="w-3 h-3 text-blue-400" />
            Accepted Orders
          </span>
        );
      case 'OUT_FOR_DELIVERY':
        return (
          <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <Bike className="w-3 h-3 text-purple-300" />
            Food Picked Up • Out for Delivery
          </span>
        );
      case 'DELIVERED':
        return (
          <span className="px-2.5 py-0.5 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-teal-400" />
            Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <XCircle className="w-3 h-3 text-rose-400" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 bg-white/10 text-zinc-400 rounded-full text-[10px] font-bold">
            {status}
          </span>
        );
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Filter and Controls Bar */}
      <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-[#F47B20]" />
              <span>Live Kitchen Orders</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Manage incoming orders, food cooking, and delivery partner handovers
            </p>
          </div>

          {/* Right Tools: Refresh */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fetchOrders(false)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer"
              title="Refresh Orders Feed"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Strictly 3 Order Management Sections: New Orders -> Accepted Orders -> Food Picked Up */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
          {[
            { id: 'ORDER_PLACED', label: 'New Orders', count: orderCounts.new, highlight: orderCounts.new > 0 },
            { id: 'RESTAURANT_ACCEPTED', label: 'Accepted Orders', count: orderCounts.accepted },
            { id: 'FOOD_PICKED_UP', label: 'Food Picked Up', count: orderCounts.pickedUp }
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setFilterStatus(st.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
                filterStatus === st.id
                  ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white shadow-md shadow-[#F47B20]/20 font-bold'
                  : st.highlight
                  ? 'bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 hover:bg-[#F47B20]/25'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              <span>{st.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                  filterStatus === st.id
                    ? 'bg-black/30 text-white'
                    : 'bg-white/10 text-zinc-300'
                }`}
              >
                {st.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Orders List / Kanban Feed */}
      {loading ? (
        <div className="text-center py-16 text-zinc-500 text-xs flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
          <span>Updating live kitchen orders...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-[#18181f]/80 rounded-2xl p-12 text-center border border-white/10 shadow-lg space-y-3">
          <ChefHat className="w-12 h-12 text-zinc-600 mx-auto" />
          <h3 className="font-bold text-sm text-white">No orders in this section</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            {filterStatus === 'ORDER_PLACED'
              ? `No new orders waiting for acceptance at ${restaurant?.name || 'your restaurant'}.`
              : filterStatus === 'RESTAURANT_ACCEPTED'
              ? 'No accepted orders waiting for delivery partner pickup right now.'
              : 'No orders have been picked up by delivery partners yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const isUpdating = updatingId === ord.id;
            const delayed = isOrderDelayed(ord);
            const elapsed = getElapsedMinutes(ord.createdAt);

            return (
              <div
                key={ord.id}
                className={`bg-[#18181f]/90 rounded-2xl p-5 sm:p-6 border transition shadow-lg space-y-4 ${
                  delayed
                    ? 'border-amber-500/60 ring-1 ring-amber-500/30 bg-amber-500/[0.02]'
                    : ord.orderStatus === 'ORDER_PLACED'
                    ? 'border-[#F47B20]/60 ring-1 ring-[#F47B20]/30 shadow-[#F47B20]/10'
                    : 'border-white/10'
                }`}
              >
                {/* Delayed Preparation Warning Alert */}
                {delayed && (
                  <div className="p-3 bg-amber-500/15 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>
                        <strong>Delayed Order:</strong> This order is taking longer than expected to prepare ({elapsed} mins elapsed, expected {prepTimeMin} mins).
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-[#D6A34A] shrink-0">
                      High Priority
                    </span>
                  </div>
                )}

                {/* Header: Order ID, Placed Time, Status badge, COD Amount */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-bold text-white tabular-nums tracking-tight">
                      #{ord.orderNumber}
                    </span>
                    {getStatusBadge(ord.orderStatus)}
                    <span className="text-xs text-zinc-400 flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      {ord.createdAt
                        ? new Date(ord.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                        : 'Recent'}
                      {ord.createdAt && ` (${elapsed} mins ago)`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                        Cash on Delivery
                      </span>
                      <span className="text-lg font-bold text-[#D6A34A] tabular-nums block mt-0.5">
                        ₹{ord.pricing?.finalAmount?.toFixed(2) || ord.pricing?.itemTotal?.toFixed(2) || '0.00'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPrintOrder(ord)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer"
                        title="Print Kitchen Order Ticket (KOT)"
                      >
                        <Printer className="w-4 h-4 text-zinc-300" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer"
                        title="View Full Order Details"
                      >
                        <Eye className="w-4 h-4 text-[#F47B20]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Body Grid: Customer Details & Ordered Dishes */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {/* Left: Customer & Delivery Info (5 cols) */}
                  <div className="md:col-span-5 space-y-2.5 text-xs">
                    <div className="p-3.5 bg-white/5 rounded-xl border border-white/5 space-y-1.5">
                      <div className="flex items-center gap-2 text-white font-bold">
                        <User className="w-4 h-4 text-[#F47B20]" />
                        <span>{ord.customerName}</span>
                      </div>
                      {ord.customerPhone && (
                        <div className="flex items-center gap-2 text-zinc-400">
                          <Phone className="w-3.5 h-3.5 text-zinc-500" />
                          <a href={`tel:${ord.customerPhone}`} className="hover:text-white transition">
                            {ord.customerPhone}
                          </a>
                        </div>
                      )}
                      {ord.deliveryAddress && (
                        <div className="flex items-start gap-2 text-zinc-400 pt-1.5 border-t border-white/5">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">
                            {ord.deliveryAddress.street}, {ord.deliveryAddress.city}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Assigned Delivery Partner Card */}
                    <div className="p-3.5 bg-purple-500/10 rounded-xl border border-purple-500/20 text-purple-200 space-y-1">
                      <div className="flex items-center justify-between font-bold text-[11px] uppercase tracking-wider text-purple-300">
                        <span className="flex items-center gap-1.5">
                          <Bike className="w-3.5 h-3.5 text-purple-400" />
                          <span>Delivery Partner:</span>
                        </span>
                        <span>{ord.deliveryPartnerName ? 'Assigned' : 'Searching'}</span>
                      </div>
                      {ord.deliveryPartnerName ? (
                        <div className="text-[11px] text-purple-200 space-y-0.5 pt-0.5">
                          <p className="font-semibold">{ord.deliveryPartnerName} ({ord.deliveryPartnerVehicle || 'Bike'})</p>
                          <p className="text-purple-300/80">
                            ⭐ {ord.deliveryPartnerRating || '4.9'}
                            {ord.deliveryPartnerPhone && ` • 📞 ${ord.deliveryPartnerPhone}`}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[11px] text-purple-300/80 italic pt-0.5">
                          FoodWala is locating a nearby delivery partner for pickup.
                        </p>
                      )}
                    </div>

                    {/* Cancellation Reason if cancelled */}
                    {ord.orderStatus === 'CANCELLED' && (
                      <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-300 text-xs">
                        <strong className="text-rose-200 block mb-0.5">Cancellation Reason:</strong>
                        <span>{ord.cancellationReason || 'Order cancelled by restaurant or customer'}</span>
                      </div>
                    )}
                  </div>

                  {/* Right: Ordered Dishes (7 cols) */}
                  <div className="md:col-span-7 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] uppercase font-bold text-zinc-400 tracking-wider">
                        Ordered Dishes ({ord.items?.length || 0})
                      </p>
                      <span className="text-[11px] text-zinc-400">
                        Cash to collect: <strong className="text-white">₹{ord.pricing?.finalAmount?.toFixed(2) || '0.00'}</strong>
                      </span>
                    </div>

                    <div className="divide-y divide-white/5 bg-white/[0.02] rounded-xl border border-white/5 p-3 max-h-48 overflow-y-auto pr-1">
                      {ord.items?.map((item, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-md bg-[#F47B20]/15 text-[#F47B20] font-bold flex items-center justify-center text-[10px] tabular-nums">
                              {item.quantity}x
                            </span>
                            <div>
                              <span className="font-semibold text-white">
                                {item.name}
                              </span>
                              {item.customizations && item.customizations.length > 0 && (
                                <p className="text-[10px] text-[#D6A34A]">
                                  + {item.customizations.map(c => c.name).join(', ')}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="font-bold text-zinc-300 tabular-nums">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Special Cooking Instructions from Diner */}
                    {ord.specialInstructions && (
                      <div className="p-2.5 bg-amber-500/10 rounded-xl text-xs text-[#D6A34A] border border-amber-500/20 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-[#D6A34A] mt-0.5" />
                        <div>
                          <strong className="block text-white">Special Cooking Note:</strong>
                          <span>"{ord.specialInstructions}"</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action Buttons based on Order Status */}
                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Payment: <strong>Cash on Delivery (COD)</strong></span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* ORDER_PLACED -> Accept Order or Reject Order */}
                    {ord.orderStatus === 'ORDER_PLACED' && (
                      <>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => setRejectModalOrder(ord)}
                          className="px-4 py-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-semibold transition cursor-pointer"
                        >
                          Reject Order
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleAction(ord.id, 'ACCEPT')}
                          className="px-5 py-2 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white rounded-xl text-xs font-bold shadow-md shadow-[#F47B20]/25 transition cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>{isUpdating ? 'Accepting...' : 'Accept Order'}</span>
                        </button>
                      </>
                    )}

                    {/* RESTAURANT_ACCEPTED -> Waiting for Delivery Partner Pickup (No Start Preparing / Food Ready buttons) */}
                    {['RESTAURANT_ACCEPTED', 'PREPARING', 'FOOD_READY'].includes(ord.orderStatus) && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {ord.restaurantAcceptedAt && (
                          <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-zinc-300 font-medium">
                            Accepted at {new Date(ord.restaurantAcceptedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-500/10 border border-blue-500/25 text-blue-300 rounded-xl font-semibold">
                          <Bike className="w-4 h-4 text-blue-400" />
                          <span>
                            {ord.deliveryPartnerName
                              ? 'Waiting for Pickup Confirmation'
                              : ord.deliveryStatus === 'ASSIGNMENT_PENDING'
                              ? 'Dispatching Nearby Delivery Partner...'
                              : 'Waiting for Delivery Partner Assignment'}
                          </span>
                        </span>
                      </div>
                    )}

                    {/* OUT_FOR_DELIVERY -> Food Picked Up (Read-only for restaurant) */}
                    {ord.orderStatus === 'OUT_FOR_DELIVERY' && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {ord.foodPickedUpAt && (
                          <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-zinc-300 font-medium">
                            Picked up at {new Date(ord.foodPickedUpAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-500/10 border border-purple-500/25 text-purple-300 rounded-xl font-semibold">
                          <Bike className="w-4 h-4 text-purple-400" />
                          <span>Out for Delivery ({ord.deliveryPartnerName || 'Assigned Partner'})</span>
                        </span>
                      </div>
                    )}

                    {/* DELIVERED -> Completed pill (Read-only) */}
                    {ord.orderStatus === 'DELIVERED' && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {ord.foodPickedUpAt && (
                          <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-zinc-400 font-medium">
                            Picked up at {new Date(ord.foodPickedUpAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold">
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          <span>Delivered ({ord.paymentStatus === 'COMPLETED' ? 'COD Collected' : ord.paymentStatus || 'Completed'})</span>
                        </span>
                      </div>
                    )}

                    {/* CANCELLED -> Cancelled pill */}
                    {ord.orderStatus === 'CANCELLED' && (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-bold">
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span>Order Cancelled</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Order Reason Modal */}
      {rejectModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#18181f] rounded-2xl p-6 max-w-sm w-full border border-white/10 shadow-2xl space-y-4">
            <div className="w-12 h-12 bg-rose-500/15 rounded-2xl flex items-center justify-center mx-auto text-rose-400 border border-rose-500/20">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h4 className="text-base font-bold text-white">
                Reject Order #{rejectModalOrder.orderNumber}?
              </h4>
              <p className="text-xs text-zinc-400">
                Please select or write a reason. The diner will be informed immediately.
              </p>
            </div>

            {/* Quick Reason Suggestions */}
            <div className="space-y-1.5 pt-1">
              {[
                'Kitchen currently at maximum capacity',
                'Key dish ingredients are out of stock',
                'Kitchen is closing early tonight',
                'Delivery location is too far'
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectReason(reason)}
                  className={`w-full text-left p-2 rounded-xl text-[11px] font-medium transition cursor-pointer ${
                    rejectReason === reason
                      ? 'bg-[#F47B20]/20 text-[#F47B20] border border-[#F47B20]/30 font-semibold'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/5'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Or write custom reason..."
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500 transition"
            />

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRejectModalOrder(null);
                  setRejectReason('');
                }}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={() => handleAction(rejectModalOrder.id, 'REJECT', rejectReason)}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#18181f] rounded-2xl max-w-lg w-full border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <span>Order #{selectedOrder.orderNumber}</span>
                  {getStatusBadge(selectedOrder.orderStatus)}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Customer: {selectedOrder.customerName} ({selectedOrder.customerEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Delivery Address */}
              <div className="p-3.5 bg-white/5 rounded-xl border border-white/5 space-y-1">
                <span className="font-bold text-white block">Delivery Destination:</span>
                <p className="text-zinc-300">
                  {selectedOrder.deliveryAddress?.street}, {selectedOrder.deliveryAddress?.locality}, {selectedOrder.deliveryAddress?.city}
                </p>
                {selectedOrder.customerPhone && (
                  <p className="text-zinc-400">Phone: {selectedOrder.customerPhone}</p>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <span className="font-bold text-white block">Food Items Breakdown:</span>
                <div className="divide-y divide-white/5 bg-white/5 rounded-xl p-3 border border-white/5">
                  {selectedOrder.items?.map((it, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="text-white font-semibold">{it.quantity}x {it.name}</span>
                        {it.customizations && it.customizations.length > 0 && (
                          <p className="text-[11px] text-[#D6A34A]">
                            + {it.customizations.map(c => c.name).join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="font-bold text-white tabular-nums">
                        ₹{(it.price * it.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Special Instructions */}
              {selectedOrder.specialInstructions && (
                <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[#D6A34A]">
                  <strong className="block text-white mb-0.5">Customer Cooking Note:</strong>
                  <span>"{selectedOrder.specialInstructions}"</span>
                </div>
              )}

              {/* Pricing Breakdown (Cash on Delivery) */}
              <div className="p-3.5 bg-white/5 rounded-xl border border-white/5 space-y-1.5 tabular-nums">
                <div className="flex justify-between text-zinc-400">
                  <span>Food Item Total:</span>
                  <span>₹{selectedOrder.pricing?.itemTotal?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery Charge:</span>
                  <span>₹{selectedOrder.pricing?.deliveryFee?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Taxes (GST):</span>
                  <span>₹{selectedOrder.pricing?.taxes?.toFixed(2) || '0.00'}</span>
                </div>
                {selectedOrder.pricing?.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount:</span>
                    <span>-₹{selectedOrder.pricing.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm text-[#D6A34A]">
                  <span>Total Cash to Collect (COD):</span>
                  <span>₹{selectedOrder.pricing?.finalAmount?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setPrintOrder(selectedOrder);
                }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 border border-white/10"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Kitchen Receipt</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kitchen Order Ticket (KOT) Print Modal */}
      {printOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-white text-black rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 font-mono text-xs">
            <div className="text-center border-b pb-3 border-zinc-300">
              <h2 className="text-base font-black uppercase tracking-wider">{restaurant?.name || 'FoodWala Kitchen'}</h2>
              <p className="text-[11px] text-zinc-600">KITCHEN ORDER TICKET (KOT)</p>
              <p className="text-[10px] text-zinc-500 mt-1">
                Date: {new Date().toLocaleDateString('en-IN')} • Time: {new Date().toLocaleTimeString('en-IN')}
              </p>
            </div>

            <div className="flex justify-between text-[11px] border-b pb-2 border-zinc-300">
              <span><strong>Order:</strong> #{printOrder.orderNumber}</span>
              <span><strong>Type:</strong> COD Delivery</span>
            </div>

            <div className="text-[11px] border-b pb-2 border-zinc-300">
              <p><strong>Customer:</strong> {printOrder.customerName}</p>
              {printOrder.customerPhone && <p><strong>Phone:</strong> {printOrder.customerPhone}</p>}
            </div>

            {/* Dishes to Cook */}
            <div className="space-y-2 border-b pb-3 border-zinc-300">
              <p className="font-bold text-[11px] uppercase tracking-wider">Dishes to Cook:</p>
              {printOrder.items?.map((it, idx) => (
                <div key={idx} className="flex justify-between items-start text-xs">
                  <span><strong>{it.quantity}x</strong> {it.name}</span>
                  <span className="font-bold">₹{it.price * it.quantity}</span>
                </div>
              ))}
            </div>

            {/* Special Instructions */}
            {printOrder.specialInstructions && (
              <div className="p-2 bg-zinc-100 rounded border border-zinc-300 text-[11px]">
                <strong>Cooking Note:</strong> "{printOrder.specialInstructions}"
              </div>
            )}

            <div className="flex justify-between font-bold text-xs pt-1 border-t border-zinc-300">
              <span>COD CASH TO COLLECT:</span>
              <span>₹{printOrder.pricing?.finalAmount?.toFixed(2) || '0.00'}</span>
            </div>

            {/* Action buttons (Print and Close) */}
            <div className="flex items-center gap-2 pt-3 border-t border-zinc-300 no-print">
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 py-2 bg-black hover:bg-zinc-800 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Ticket</span>
              </button>
              <button
                type="button"
                onClick={() => setPrintOrder(null)}
                className="px-4 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerOrdersTab;
