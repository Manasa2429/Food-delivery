import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Package,
  Clock,
  MapPin,
  FileText,
  Star,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Truck,
  ChefHat,
  ShoppingBag,
  Store
} from 'lucide-react';

export default function OrderHistoryTimeline({
  orders = [],
  loading = false,
  error = '',
  onViewInvoice,
  onReview,
  onReorder
}) {
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#F47B20] border-t-transparent animate-spin" />
        <p className="text-xs font-medium text-zinc-400">
          Loading your order history...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="py-16 text-center space-y-5 max-w-md mx-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="w-18 h-18 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400"
        >
          <Package className="w-9 h-9 text-zinc-500" />
        </motion.div>

        <div className="space-y-1.5">
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            No Past Orders Yet
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Every memorable culinary journey starts with your first order. Explore our handpicked Bengaluru menus!
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-[#F47B20]/25 cursor-pointer active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Discover Menus</span>
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const s = String(status || '').toUpperCase();
    switch (s) {
      case 'DELIVERED':
        return {
          pill: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25',
          icon: <CheckCircle2 className="w-3.5 h-3.5" />,
          label: 'Delivered'
        };
      case 'OUT_FOR_DELIVERY':
        return {
          pill: 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
          icon: <Truck className="w-3.5 h-3.5" />,
          label: 'Out for Delivery'
        };
      case 'RESTAURANT_ACCEPTED':
      case 'PREPARING':
      case 'FOOD_READY':
        return {
          pill: 'bg-[#F47B20]/10 text-[#F47B20] border border-[#F47B20]/25',
          icon: <ChefHat className="w-3.5 h-3.5" />,
          label: 'Restaurant Accepted'
        };
      case 'CANCELLED':
        return {
          pill: 'bg-rose-500/10 text-rose-400 border border-rose-500/25',
          icon: <AlertCircle className="w-3.5 h-3.5" />,
          label: 'Cancelled'
        };
      default:
        return {
          pill: 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
          icon: <Clock className="w-3.5 h-3.5" />,
          label: 'Order Placed'
        };
    }
  };

  const toggleExpand = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Order History
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed with FoodWala
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order, index) => {
          const orderId = order.id || order._id || `order-${index}`;
          const isExpanded = expandedOrderId === orderId;
          const statusMeta = getStatusBadge(order.orderStatus || order.status);
          const orderDate = order.createdAt
            ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })
            : 'Recent Order';

          const totalAmount =
            order.pricing?.finalAmount ||
            order.pricing?.totalAmount ||
            order.totalAmount ||
            order.total ||
            (order.items || []).reduce((sum, it) => sum + (it.price || 0) * (it.quantity || 1), 0);

          const itemsCount = (order.items || []).reduce(
            (acc, it) => acc + (it.quantity || 1),
            0
          );

          return (
            <div
              key={orderId}
              className="rounded-2xl bg-[#17171d]/90 border border-white/10 hover:border-white/20 transition-all duration-300 shadow-md overflow-hidden"
            >
                {/* Order Summary Row (Always Visible) */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    
                    {/* Left: Restaurant Name & Date */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-[#F47B20] flex-shrink-0" />
                        <h4 className="text-base font-semibold text-white truncate">
                          {order.restaurantName || 'Bengaluru Restaurant'}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span>{orderDate}</span>
                        <span>•</span>
                        <span className="tabular-nums font-medium text-zinc-500">
                          #{String(orderId).slice(-8).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Right: Amount & Status Badge */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                      <div className="text-left sm:text-right">
                        <span className="text-base tabular-nums font-bold text-[#D6A34A] block">
                          ₹{totalAmount}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusMeta.pill}`}>
                        {statusMeta.icon}
                        <span>{statusMeta.label}</span>
                      </div>
                    </div>
                  </div>

                  {/* Items Preview Line & Expand Action */}
                  <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <p className="text-zinc-300 truncate max-w-xl font-normal">
                      {(order.items || [])
                        .map((it) => `${it.quantity || 1}x ${it.name}`)
                        .join(', ')}
                    </p>

                    <button
                      type="button"
                      onClick={() => toggleExpand(orderId)}
                      className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition font-medium cursor-pointer self-start sm:self-auto"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'View Order Details'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#F47B20]" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expandable Order Breakdown Accordion */}
                {isExpanded && (
                  <div className="border-t border-white/10 bg-black/40">
                    <div className="p-5 sm:p-6 space-y-5 text-xs">
                        
                        {/* 1. Itemized Table */}
                        <div className="space-y-2">
                          <span className="text-zinc-400 uppercase text-[11px] tracking-wider block font-medium">
                            Ordered Dishes
                          </span>
                          <div className="divide-y divide-white/5 rounded-xl bg-white/5 border border-white/5 overflow-hidden">
                            {(order.items || []).map((item, idx) => (
                              <div
                                key={item.id || idx}
                                className="p-3 flex items-center justify-between gap-4"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <div
                                      className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                                        item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                                      }`}
                                    />
                                    <span className="font-semibold text-white truncate">
                                      {item.name}
                                    </span>
                                  </div>
                                  {item.specialInstructions && (
                                    <p className="text-[11px] text-zinc-400 italic pl-4.5 mt-0.5">
                                      Note: {item.specialInstructions}
                                    </p>
                                  )}
                                </div>

                                <div className="text-right flex-shrink-0 tabular-nums">
                                  <span className="text-zinc-400">
                                    {item.quantity || 1} × ₹{item.price}
                                  </span>
                                  <span className="text-white font-semibold ml-3">
                                    ₹{(item.quantity || 1) * item.price}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 2. Delivery Address */}
                        {order.deliveryAddress && (
                          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                            <span className="text-zinc-400 uppercase text-[11px] tracking-wider flex items-center gap-1.5 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-[#F47B20]" />
                              <span>Delivery Address</span>
                            </span>
                            <p className="text-zinc-200 leading-relaxed font-normal">
                              {typeof order.deliveryAddress === 'string'
                                ? order.deliveryAddress
                                : `${order.deliveryAddress.street || ''}, ${order.deliveryAddress.city || 'Bengaluru'}`}
                            </p>
                          </div>
                        )}

                        {/* 3. Action Buttons */}
                        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                          {order.id && (
                            <Link
                              to={`/orders/${order.id}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs transition cursor-pointer"
                            >
                              <Truck className="w-3.5 h-3.5 text-[#F47B20]" />
                              <span>Track Order</span>
                            </Link>
                          )}

                          {onViewInvoice && (
                            <button
                              type="button"
                              onClick={() => onViewInvoice(order)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-xs transition cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#D6A34A]" />
                              <span>View Invoice</span>
                            </button>
                          )}

                          {onReview && (order.orderStatus || order.status) === 'DELIVERED' && (
                            order.reviewed || order.isReviewed ? (
                              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-semibold text-xs">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Rating Submitted</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onReview(order)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-xs transition cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 text-amber-400" />
                                <span>Rate & Review</span>
                              </button>
                            )
                          )}

                          {onReorder && (
                            <button
                              type="button"
                              onClick={() => onReorder(order)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] active:scale-95 text-white font-bold text-xs transition shadow-md shadow-[#F47B20]/20 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reorder Dishes</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
