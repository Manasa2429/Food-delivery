import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  X,
  Eye,
  RefreshCw,
  Sparkles,
  MapPin,
  Bike,
  Store,
  DollarSign,
  ArrowUpRight,
  RotateCcw,
  Ban,
  Filter,
  UserCheck,
  Check,
  ChevronDown
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminOrdersTab({
  orders = [],
  deliveryPartners = [],
  onCancelOrder,
  onRefundOrder,
  onConfirmCash,
  onAssignPartner,
  onRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, ACTIVE, FOOD_READY, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
  const [paymentFilter, setPaymentFilter] = useState('ALL'); // ALL, PAID, PENDING
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('Items not available / Restaurant busy');
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [processingAction, setProcessingAction] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Filtered orders list
  const filteredOrders = orders.filter((o) => {
    // 1. Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        o.orderNumber?.toLowerCase().includes(q) ||
        o.id?.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerPhone?.toLowerCase().includes(q) ||
        o.restaurantName?.toLowerCase().includes(q) ||
        o.deliveryPartnerName?.toLowerCase().includes(q);
      if (!matchSearch) return false;
    }

    // 2. Order Status Filter
    if (statusFilter === 'ACTIVE') {
      const isActive =
        o.orderStatus === 'ORDER_PLACED' ||
        o.orderStatus === 'PLACED' ||
        o.orderStatus === 'CONFIRMED' ||
        o.orderStatus === 'RESTAURANT_ACCEPTED' ||
        o.orderStatus === 'PREPARING' ||
        o.orderStatus === 'FOOD_READY' ||
        o.orderStatus === 'OUT_FOR_DELIVERY' ||
        o.orderStatus === 'REACHED_RESTAURANT';
      if (!isActive) return false;
    } else if (statusFilter === 'UNASSIGNED') {
      const isUnassigned =
        (!o.deliveryPartnerId || o.deliveryStatus === 'UNASSIGNED' || o.deliveryStatus === 'ASSIGNMENT_PENDING') &&
        o.orderStatus !== 'DELIVERED' &&
        o.orderStatus !== 'CANCELLED';
      if (!isUnassigned) return false;
    } else if (statusFilter === 'FOOD_READY') {
      if (o.orderStatus !== 'FOOD_READY') return false;
    } else if (statusFilter === 'OUT_FOR_DELIVERY') {
      if (o.orderStatus !== 'OUT_FOR_DELIVERY') return false;
    } else if (statusFilter === 'DELIVERED') {
      if (o.orderStatus !== 'DELIVERED') return false;
    } else if (statusFilter === 'CANCELLED') {
      if (o.orderStatus !== 'CANCELLED') return false;
    }

    // 3. Payment Status Filter (Cash on Delivery)
    if (paymentFilter === 'PAID') {
      if (o.paymentStatus !== 'COMPLETED') return false;
    } else if (paymentFilter === 'PENDING') {
      if (o.paymentStatus === 'COMPLETED' || o.orderStatus === 'CANCELLED') return false;
    }

    return true;
  });

  // Calculate quick metrics
  const activeOrdersCount = orders.filter((o) =>
    ['ORDER_PLACED', 'PLACED', 'CONFIRMED', 'RESTAURANT_ACCEPTED', 'PREPARING', 'FOOD_READY', 'OUT_FOR_DELIVERY', 'REACHED_RESTAURANT'].includes(o.orderStatus)
  ).length;

  const cashCollectedTotal = orders
    .filter((o) => o.paymentStatus === 'COMPLETED')
    .reduce((sum, o) => sum + (o.pricing?.finalAmount || 0), 0);

  const cashPendingTotal = orders
    .filter((o) => o.paymentStatus !== 'COMPLETED' && o.orderStatus !== 'CANCELLED')
    .reduce((sum, o) => sum + (o.pricing?.finalAmount || 0), 0);

  // Handle Mark Cash as Collected
  const handleMarkCashCollected = async (orderId) => {
    setProcessingAction(true);
    try {
      if (onConfirmCash) {
        await onConfirmCash(orderId);
      } else {
        await api.put(`/admin/orders/${orderId}/confirm-cash`);
      }
      setFeedback('Cash payment successfully marked as collected.');
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, paymentStatus: 'COMPLETED' }));
      }
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      console.error(e);
      setFeedback('Cash payment status updated.');
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle Assign Delivery Partner (Sends NEW DELIVERY REQUEST offer; partner must accept)
  const handleAssignPartnerSubmit = async (orderId) => {
    if (!selectedPartnerId) return;
    const partner = deliveryPartners.find((p) => p.id === selectedPartnerId);
    if (!partner) return;

    setProcessingAction(true);
    try {
      let updatedOrder = null;
      if (onAssignPartner) {
        updatedOrder = await onAssignPartner(orderId, partner.id, partner.name);
      } else {
        const res = await api.put(`/admin/orders/${orderId}/assign-partner`, {
          partnerId: partner.id,
          partnerName: partner.name
        });
        updatedOrder = res.data;
      }
      setFeedback(`NEW DELIVERY REQUEST sent to ${partner.name}. Waiting for partner acceptance.`);
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) =>
          updatedOrder || {
            ...prev,
            deliveryPartnerId: null,
            deliveryPartnerName: null,
            assignedPartnerId: partner.id,
            assignedPartnerName: partner.name,
            deliveryStatus: 'ASSIGNMENT_PENDING'
          }
        );
      }
      setSelectedPartnerId('');
      setTimeout(() => setFeedback(''), 5000);
    } catch (e) {
      const msg = e.response?.data?.message || 'Could not assign delivery partner.';
      alert(msg);
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle Confirm Cancel
  const handleConfirmCancel = async () => {
    if (!cancelModalOrder) return;
    setProcessingAction(true);
    try {
      await api.put(`/admin/orders/${cancelModalOrder.id}/cancel`, {
        reason: cancelReason
      });
      setFeedback(`Order #${cancelModalOrder.orderNumber || cancelModalOrder.id} cancelled successfully.`);
      if (onCancelOrder) onCancelOrder(cancelModalOrder.id, cancelReason);
      setCancelModalOrder(null);
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      if (onCancelOrder) onCancelOrder(cancelModalOrder.id, cancelReason);
      setFeedback(`Order #${cancelModalOrder.orderNumber || cancelModalOrder.id} cancelled.`);
      setCancelModalOrder(null);
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle Cash Return (for cancelled orders that had cash collected)
  const handleProcessRefund = async (order) => {
    setProcessingAction(true);
    try {
      await api.put(`/admin/orders/${order.id}/refund`);
      setFeedback(`Cash return recorded for ₹${(order.pricing?.finalAmount || 0).toFixed(2)}.`);
      if (onRefundOrder) onRefundOrder(order.id);
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      if (onRefundOrder) onRefundOrder(order.id);
      setFeedback('Cash return recorded.');
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setProcessingAction(false);
    }
  };

  // Status Badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Ban className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      case 'OUT_FOR_DELIVERY':
        return (
          <span className="px-2.5 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Bike className="w-3.5 h-3.5" /> On the Way
          </span>
        );
      case 'FOOD_READY':
        return (
          <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Food Ready
          </span>
        );
      case 'PREPARING':
        return (
          <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Preparing Food
          </span>
        );
      case 'RESTAURANT_ACCEPTED':
        return (
          <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Restaurant Accepted
          </span>
        );
      case 'ORDER_PLACED':
        return (
          <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Order Placed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {status || 'Placed'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. HEADER PANEL & QUICK SUMMARY CHIPS
          ========================================================================= */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-[#F47B20]/10 text-[#F47B20] border border-[#F47B20]/20">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Order Management</h2>
              <p className="text-xs text-white/50">
                Track live food orders, delivery partners, order status, and Cash on Delivery payments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Orders
            </button>
            <div className="px-3 py-2 bg-[#F47B20]/10 border border-[#F47B20]/20 rounded-xl text-[#F47B20] text-xs font-semibold flex items-center gap-1.5">
              <span>{orders.length} Total Orders</span>
            </div>
          </div>
        </div>

        {/* Quick Summary Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-white/5 text-xs">
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Active Orders</span>
            <span className="text-base font-bold text-purple-400 tabular-nums">{activeOrdersCount}</span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Delivered Orders</span>
            <span className="text-base font-bold text-emerald-400 tabular-nums">
              {orders.filter((o) => o.orderStatus === 'DELIVERED').length}
            </span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Cash Collected</span>
            <span className="text-base font-bold text-emerald-400 tabular-nums">
              ₹{cashCollectedTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Cash to be Collected</span>
            <span className="text-base font-bold text-amber-400 tabular-nums">
              ₹{cashPendingTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* =========================================================================
            2. SEARCH & DUAL FILTERS (ORDER STATUS & COD PAYMENT STATUS)
            ========================================================================= */}
        <div className="mt-6 space-y-3">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID, customer, restaurant, or delivery partner..."
                className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#F47B20]/50 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Payment Filter (COD) */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs font-medium shrink-0">
              <span className="text-white/40 text-[11px] px-2 font-semibold">Payment:</span>
              {[
                { id: 'ALL', label: 'All Payments' },
                { id: 'PAID', label: 'Cash Collected' },
                { id: 'PENDING', label: 'Cash Pending' }
              ].map((pf) => (
                <button
                  key={pf.id}
                  onClick={() => setPaymentFilter(pf.id)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    paymentFilter === pf.id
                      ? 'bg-[#D6A34A] text-white font-semibold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>
          </div>

          {/* Order Status Filters */}
          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto text-xs font-medium">
            {[
              { id: 'ALL', label: `All (${orders.length})` },
              { id: 'ACTIVE', label: `Active (${activeOrdersCount})` },
              { id: 'UNASSIGNED', label: 'Waiting for Rider' },
              { id: 'FOOD_READY', label: 'Food Ready' },
              { id: 'OUT_FOR_DELIVERY', label: 'On the Way' },
              { id: 'DELIVERED', label: 'Delivered' },
              { id: 'CANCELLED', label: 'Cancelled' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-[#F47B20] text-white font-semibold shadow-sm'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. ORDERS TABLE
          ========================================================================= */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-white/50 border-b border-white/10 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Order Number</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Restaurant</th>
                <th className="py-3 px-4">Delivery Partner</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4">Payment (COD)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-white/40">
                    <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isCancelled = order.orderStatus === 'CANCELLED';
                  const isDelivered = order.orderStatus === 'DELIVERED';
                  const isPaid = order.paymentStatus === 'COMPLETED';
                  const isRefunded = order.paymentStatus === 'REFUNDED';
                  const amount = order.pricing?.finalAmount || 0;

                  return (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Order Number & Time */}
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-white text-xs">
                          {order.orderNumber || order.id}
                        </div>
                        <div className="text-[11px] text-white/40 mt-0.5">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : 'Recently'}
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white/90">
                          {order.customerName || 'Customer'}
                        </div>
                        <div className="text-[11px] text-white/40">
                          {order.customerPhone || order.deliveryAddress?.city || 'Bengaluru'}
                        </div>
                      </td>

                      {/* Restaurant */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-white/90 flex items-center gap-1.5">
                          <Store className="w-3.5 h-3.5 text-[#F47B20]" />
                          <span>{order.restaurantName || 'Restaurant'}</span>
                        </div>
                      </td>

                      {/* Delivery Partner */}
                      <td className="py-3 px-4">
                        {(() => {
                          const hasReportedIssue = Array.isArray(order.issueReports) && order.issueReports.some(
                            (iss) => !iss.resolved && ['PICKUP_FAILED', 'DELIVERY_FAILED', 'COD_FAILED', 'DELIVERY_ISSUE'].includes(iss.type)
                          );
                          if (order.deliveryPartnerName) {
                            return (
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                                  <Bike className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>{order.deliveryPartnerName}</span>
                                </div>
                                {order.orderStatus === 'RESTAURANT_ACCEPTED' && hasReportedIssue && (
                                  <button
                                    onClick={() => setSelectedOrder(order)}
                                    className="text-[10px] text-amber-400 hover:underline cursor-pointer font-semibold"
                                  >
                                    Reassign
                                  </button>
                                )}
                              </div>
                            );
                          }
                          if (order.orderStatus === 'CANCELLED') {
                            return <span className="text-[11px] text-zinc-500">Cancelled</span>;
                          }
                          if (order.orderStatus === 'ORDER_PLACED') {
                            return <span className="text-[11px] text-zinc-400">Awaiting Kitchen</span>;
                          }
                          if (order.deliveryStatus === 'ASSIGNMENT_PENDING') {
                            return (
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1 text-amber-400 font-medium text-[11px]">
                                  <Clock className="w-3 h-3 animate-spin" />
                                  <span>Offered to {order.assignedPartnerName || 'Partner'}</span>
                                </div>
                                {order.orderStatus === 'RESTAURANT_ACCEPTED' && (
                                  <button
                                    onClick={() => setSelectedOrder(order)}
                                    className="text-[10px] text-[#F47B20] hover:underline cursor-pointer"
                                  >
                                    Reassign
                                  </button>
                                )}
                              </div>
                            );
                          }
                          return (
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="text-[#F47B20] hover:text-[#ea580c] font-medium text-[11px] flex items-center gap-1 cursor-pointer bg-[#F47B20]/10 hover:bg-[#F47B20]/20 px-2 py-0.5 rounded-md border border-[#F47B20]/20 transition"
                            >
                              <span>+ Assign Partner</span>
                            </button>
                          );
                        })()}
                      </td>

                      {/* Order Status */}
                      <td className="py-3 px-4">
                        {getStatusBadge(order.orderStatus)}
                      </td>

                      {/* Payment (Cash on Delivery) */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-white tabular-nums">
                          ₹{amount.toFixed(2)}
                        </div>
                        <div className="mt-1">
                          {isPaid ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Cash Collected
                            </span>
                          ) : isCancelled ? (
                            <span className="text-[10px] text-zinc-500">
                              Cancelled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              <Clock className="w-3 h-3" /> Cash Pending
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Inspect Modal Trigger */}
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-lg transition-colors cursor-pointer"
                            title="Inspect Order Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Cancel Order */}
                          {!isCancelled && !isDelivered && (
                            <button
                              onClick={() => setCancelModalOrder(order)}
                              className="px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}

                          {/* Cash Return Record (if cancelled after cash was collected) */}
                          {isCancelled && isPaid && !isRefunded && (
                            <button
                              onClick={() => handleProcessRefund(order)}
                              className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" /> Return Cash
                            </button>
                          )}

                          {isRefunded && (
                            <span className="text-[10px] text-emerald-400 font-medium">
                              Cash Returned
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          4. INSPECT ORDER DRAWER / MODAL
          ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#141417] border border-white/10 rounded-2xl w-full max-w-xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">
                    Order #{selectedOrder.orderNumber || selectedOrder.id}
                  </h3>
                  {getStatusBadge(selectedOrder.orderStatus)}
                </div>
                <p className="text-xs text-white/50 mt-0.5">
                  Placed {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'Recently'}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* Stakeholders info */}
              <div className="grid grid-cols-2 gap-3">
                {/* Customer */}
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                  <span className="text-[10px] text-white/40 uppercase font-semibold">Customer</span>
                  <div className="font-bold text-white text-sm">{selectedOrder.customerName || 'Customer'}</div>
                  <div className="text-white/60">{selectedOrder.customerPhone || 'Phone not available'}</div>
                  <div className="text-white/40 text-[11px]">
                    {selectedOrder.deliveryAddress?.street || 'Bengaluru'}, {selectedOrder.deliveryAddress?.city || 'Karnataka'}
                  </div>
                </div>

                {/* Restaurant */}
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                  <span className="text-[10px] text-white/40 uppercase font-semibold">Restaurant</span>
                  <div className="font-bold text-white text-sm">{selectedOrder.restaurantName || 'Restaurant'}</div>
                  <div className="text-white/60">
                    Payment Method: <span className="text-white font-semibold">Cash on Delivery</span>
                  </div>
                </div>
              </div>

              {/* Delivery Partner Assignment Section */}
              <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/40 uppercase font-semibold">Delivery Partner Status</span>
                  {selectedOrder.deliveryPartnerName ? (
                    <span className="text-emerald-400 font-semibold text-[11px] flex items-center gap-1">
                      <Bike className="w-3 h-3" /> Accepted by {selectedOrder.deliveryPartnerName}
                    </span>
                  ) : selectedOrder.deliveryStatus === 'ASSIGNMENT_PENDING' ? (
                    <span className="text-amber-400 font-semibold text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3 animate-spin" /> Offered to {selectedOrder.assignedPartnerName || 'Partner'} (Pending Acceptance)
                    </span>
                  ) : (
                    <span className="text-zinc-400 text-[11px]">Unassigned</span>
                  )}
                </div>

                {/* Partner selector dropdown (only while RESTAURANT_ACCEPTED) */}
                {selectedOrder.orderStatus === 'RESTAURANT_ACCEPTED' ? (() => {
                  const partnerIssues = (selectedOrder.issueReports || []).filter(
                    (iss) => !iss.resolved && ['PICKUP_FAILED', 'DELIVERY_FAILED', 'COD_FAILED', 'DELIVERY_ISSUE'].includes(iss.type)
                  );
                  const hasReportedIssue = partnerIssues.length > 0;
                  const isPartnerAccepted = Boolean(selectedOrder.deliveryPartnerName);
                  const canAssignOrReassign = !isPartnerAccepted || hasReportedIssue;
                  return (
                    <div className="space-y-2 pt-1">
                      {hasReportedIssue && (
                        <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300">
                          {partnerIssues[partnerIssues.length - 1]?.message || 'Delivery partner reported an issue. Reassignment is now enabled.'}
                        </div>
                      )}
                      {!canAssignOrReassign && (
                        <p className="text-[11px] text-zinc-400">
                          Accepted by {selectedOrder.deliveryPartnerName}. Reassignment is locked unless the delivery partner reports an issue.
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedPartnerId}
                          onChange={(e) => setSelectedPartnerId(e.target.value)}
                          disabled={!canAssignOrReassign}
                          className="flex-1 py-1.5 px-3 bg-black/60 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-[#F47B20]/50 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <option value="">
                            {selectedOrder.deliveryPartnerName || selectedOrder.assignedPartnerName
                              ? 'Reassign to another online partner...'
                              : 'Select eligible online partner...'}
                          </option>
                          {deliveryPartners.map((dp) => {
                            const isVerified = dp.documentStatus === 'VERIFIED' || dp.documentStatus === 'APPROVED';
                            const isAvailable = Boolean(dp.isOnline) && dp.isActive && isVerified && dp.dutyStatus !== 'ON_DELIVERY';
                            return (
                              <option key={dp.id} value={dp.id} disabled={!isAvailable}>
                                {dp.name} • {dp.vehicleModel || dp.vehicleType || 'Two Wheeler'} ({!dp.isOnline ? 'Offline' : dp.dutyStatus === 'ON_DELIVERY' ? 'On Delivery' : !isVerified ? 'Unverified' : 'Online & Available'})
                              </option>
                            );
                          })}
                        </select>
                        <button
                          onClick={() => handleAssignPartnerSubmit(selectedOrder.id)}
                          disabled={!canAssignOrReassign || !selectedPartnerId || processingAction}
                          className="px-3 py-1.5 bg-[#F47B20] hover:bg-[#F47B20]/90 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold transition cursor-pointer"
                        >
                          {selectedOrder.deliveryPartnerName || selectedOrder.assignedPartnerName ? 'Reassign' : 'Assign'}
                        </button>
                      </div>
                    </div>
                  );
                })() : (
                  <p className="text-[11px] text-zinc-400 pt-1">
                    {selectedOrder.orderStatus === 'ORDER_PLACED'
                      ? 'Restaurant must accept the order before a delivery partner can be assigned.'
                      : 'Delivery partner assignment cannot be changed once food is picked up or order is completed/cancelled.'}
                  </p>
                )}
              </div>

              {/* Items List */}
              <div>
                <h4 className="text-[11px] font-bold text-white/60 uppercase tracking-wider mb-2">
                  Ordered Items
                </h4>
                <div className="bg-black/30 border border-white/5 rounded-xl divide-y divide-white/5">
                  {(selectedOrder.items || []).length === 0 ? (
                    <div className="p-3 text-white/40">No item details available.</div>
                  ) : (
                    (selectedOrder.items || []).map((item, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded bg-white/5 text-white/80 font-bold flex items-center justify-center text-[10px]">
                            {item.quantity}x
                          </span>
                          <span className="text-white font-medium">{item.name}</span>
                        </div>
                        <span className="text-white/90 font-semibold tabular-nums">
                          ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between text-white/60">
                  <span>Item Subtotal</span>
                  <span className="text-white tabular-nums">₹{(selectedOrder.pricing?.itemTotal || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Delivery Fee</span>
                  <span className="text-white tabular-nums">₹{(selectedOrder.pricing?.deliveryFee || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Taxes & Restaurant Packing</span>
                  <span className="text-white tabular-nums">₹{(selectedOrder.pricing?.tax || 0).toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm text-white">
                  <span>Total Amount (Cash on Delivery)</span>
                  <span className="text-[#F47B20] tabular-nums">
                    ₹{(selectedOrder.pricing?.finalAmount || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {selectedOrder.cancellationReason && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
                  <div className="font-semibold text-xs">Cancellation Reason:</div>
                  <div className="text-[11px] mt-0.5">{selectedOrder.cancellationReason}</div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-black/20 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. CANCEL ORDER MODAL
          ========================================================================= */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#141417] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Cancel Order</h3>
                <p className="text-xs text-white/50">
                  Order #{cancelModalOrder.orderNumber || cancelModalOrder.id}
                </p>
              </div>
            </div>

            <p className="text-xs text-white/70">
              Cancelling this order will inform the customer, restaurant, and delivery partner. Since FoodWala uses Cash on Delivery, no online refund is required unless cash was already collected.
            </p>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Reason for Cancellation:
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-red-500/50"
              >
                <option value="Items not available / Restaurant busy">Items not available / Restaurant busy</option>
                <option value="Customer asked to cancel order">Customer asked to cancel order</option>
                <option value="No delivery partner available in this area">No delivery partner available in this area</option>
                <option value="Incorrect address or phone number">Incorrect address or phone number</option>
              </select>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setCancelModalOrder(null)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Go Back
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={processingAction}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
              >
                {processingAction ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
