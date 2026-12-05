import React, { useState, useEffect } from 'react';
import {
  Radio,
  MapPin,
  Clock,
  Navigation,
  Check,
  X,
  Phone,
  Store,
  User,
  Zap,
  ArrowRight,
  Flame,
  AlertTriangle,
  RefreshCw,
  ShoppingBag,
  Info
} from 'lucide-react';

export default function DeliveryRequestsTab({
  requests = [],
  onAcceptRequest,
  onRejectRequest,
  onRefresh,
  isOnline = true,
  onGoOnline
}) {
  const [rejectingOrderId, setRejectingOrderId] = useState(null);
  const [rejectReason, setRejectReason] = useState('Distance too far');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [inspectingOrder, setInspectingOrder] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState({});
  const [processingOrderId, setProcessingOrderId] = useState(null);

  // Countdown timer for targeted offers
  useEffect(() => {
    const initialTimers = {};
    requests.forEach((r) => {
      if (r.remainingSeconds && r.remainingSeconds > 0) {
        initialTimers[r.orderId] = r.remainingSeconds;
      } else if (r.isTargetedOffer) {
        initialTimers[r.orderId] = 45;
      }
    });
    setTimeRemaining(initialTimers);

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        let hasExpired = false;
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          if (next[key] > 0) {
            next[key] -= 1;
            if (next[key] === 0) hasExpired = true;
          }
        });
        if (hasExpired && onRefresh) {
          onRefresh();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [requests]);

  const handleAcceptClick = async (orderId) => {
    if (processingOrderId) return;
    setProcessingOrderId(orderId);
    try {
      await onAcceptRequest(orderId);
    } catch (e) {
      setFeedbackMsg(e.response?.data?.message || 'Could not accept delivery request.');
    } finally {
      setProcessingOrderId(null);
    }
  };

  const handleConfirmReject = async (orderId) => {
    if (processingOrderId) return;
    setProcessingOrderId(orderId);
    try {
      await onRejectRequest(orderId, rejectReason);
      setRejectingOrderId(null);
      setFeedbackMsg('Order passed. It is now cascading to next eligible delivery partner.');
      setTimeout(() => setFeedbackMsg(''), 4500);
    } catch (e) {
      setFeedbackMsg(e.response?.data?.message || 'Could not reject order.');
    } finally {
      setProcessingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. HEADER
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              New Delivery Requests
            </h2>
            {isOnline ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 tabular-nums">
                {requests.length} Available
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-500/15 text-zinc-400 border border-zinc-500/30 tabular-nums">
                Offline
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 font-normal">
            {isOnline
              ? "New orders available for pickup and delivery nearby"
              : "You are currently offline. Turn your duty online to start receiving delivery requests."}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold border border-white/10 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
          <span>Refresh</span>
        </button>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center justify-between gap-2">
          <span>{feedbackMsg}</span>
          <button type="button" onClick={() => setFeedbackMsg('')} className="text-amber-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* =========================================================================
          2. REQUESTS LIST
          ========================================================================= */}
      {!isOnline ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-zinc-500">
            <Radio className="w-8 h-8 text-zinc-500" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">You are Currently Offline</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Delivery requests are only sent to online delivery partners. Turn your duty online to start receiving orders nearby.
            </p>
          </div>
          {onGoOnline && (
            <button
              type="button"
              onClick={onGoOnline}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              Go Online
            </button>
          )}
        </div>
      ) : requests.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-zinc-500">
            <Radio className="w-8 h-8 text-zinc-500 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No new delivery requests right now</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              You are online and ready! As soon as a nearby restaurant prepares an order, it will appear here immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 rounded-xl bg-[#F47B20] text-white text-xs font-bold hover:bg-[#ea580c] transition cursor-pointer"
          >
            Check for New Orders
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req.orderId}
              className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 hover:border-white/20 transition shadow-xl relative overflow-hidden group"
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                {/* Left: Journey Path */}
                <div className="space-y-4 flex-1 min-w-0">
                  {/* Top Bar with Order Number & Earnings */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">
                        {req.orderNumber}
                      </span>
                      {req.isTargetedOffer ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1 animate-pulse">
                          <Clock className="w-3 h-3 text-amber-400" />
                          <span>Accept in {timeRemaining[req.orderId] ?? (req.remainingSeconds || 45)}s</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Ready for Pickup
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-zinc-400">Guaranteed Pay:</span>
                      <span className="text-base font-bold text-[#D6A34A] tabular-nums">
                        ₹{req.deliveryFeeEarned}
                      </span>
                    </div>
                  </div>

                  {/* Journey Path: Restaurant to Customer */}
                  <div className="space-y-3 relative pl-6 border-l-2 border-dashed border-white/15 ml-2">
                    {/* Pickup Point */}
                    <div className="relative">
                      <div className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-[#F47B20] flex items-center justify-center ring-4 ring-[#141417]">
                        <Store className="w-2.5 h-2.5 text-white" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                          1. Pickup from Restaurant
                        </span>
                        <h4 className="text-sm font-bold text-white">{req.restaurantName}</h4>
                        <p className="text-xs text-zinc-400">{req.restaurantAddress}</p>
                      </div>
                    </div>

                    {/* Delivery Point */}
                    <div className="relative pt-1">
                      <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center ring-4 ring-[#141417]">
                        <User className="w-2.5 h-2.5 text-white" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          2. Deliver to Customer
                        </span>
                        <h4 className="text-sm font-bold text-white">{req.customerName}</h4>
                        <p className="text-xs text-zinc-400">{req.customerAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Specs: Distance, ETA, Items */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-1">
                    <span className="flex items-center gap-1 text-zinc-300 font-semibold">
                      <Navigation className="w-3.5 h-3.5 text-[#F47B20]" />
                      Distance: {req.estimatedDistanceKm} km
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      Est. Time: {req.estimatedTimeMinutes} mins
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-zinc-400" />
                      Packages: {req.itemCount} items
                    </span>
                    {req.finalAmount > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-[#D6A34A] font-semibold">
                          Cash to Collect: ₹{req.finalAmount}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2.5 w-full lg:w-48 flex-shrink-0">
                  <button
                    type="button"
                    disabled={processingOrderId === req.orderId}
                    onClick={() => handleAcceptClick(req.orderId)}
                    className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-[#F47B20]/25 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Zap className="w-4 h-4 text-white" />
                    <span>{processingOrderId === req.orderId ? 'Accepting...' : 'Accept Delivery'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInspectingOrder(req)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold text-xs border border-white/10 transition cursor-pointer"
                  >
                    View Details
                  </button>

                  {rejectingOrderId === req.orderId ? (
                    <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-2">
                      <label className="text-[10px] text-zinc-400 font-semibold block">
                        Reason for passing:
                      </label>
                      <select
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="w-full px-2 py-1 bg-black/80 border border-white/20 rounded-lg text-xs text-white"
                      >
                        <option value="Distance too far">Distance too far</option>
                        <option value="Heavy rain / traffic">Heavy rain / traffic</option>
                        <option value="Vehicle issue">Vehicle issue</option>
                        <option value="Taking a break">Taking a break</option>
                      </select>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleConfirmReject(req.orderId)}
                          className="flex-1 py-1 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-bold hover:bg-rose-500/30"
                        >
                          Confirm Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingOrderId(null)}
                          className="px-2 py-1 text-zinc-400 hover:text-white text-[11px]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRejectingOrderId(req.orderId)}
                      className="w-full px-4 py-2 rounded-xl bg-white/5 hover:bg-rose-500/10 hover:text-rose-300 hover:border-rose-500/20 text-zinc-400 font-semibold text-xs border border-white/10 transition cursor-pointer"
                    >
                      Pass / Reject
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      {inspectingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setInspectingOrder(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="font-mono text-xs font-bold text-[#F47B20]">
                {inspectingOrder.orderNumber}
              </span>
              <h3 className="text-lg font-bold text-white">Delivery Order Details</h3>
              <p className="text-xs text-zinc-400">
                Guaranteed Pay: <span className="text-[#D6A34A] font-bold">₹{inspectingOrder.deliveryFeeEarned}</span>
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[11px] text-zinc-500 block">Pickup Restaurant</span>
                <p className="font-bold text-white">{inspectingOrder.restaurantName}</p>
                <p className="text-zinc-400">{inspectingOrder.restaurantAddress}</p>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[11px] text-zinc-500 block">Customer Drop Address</span>
                <p className="font-bold text-white">{inspectingOrder.customerName}</p>
                <p className="text-zinc-400">{inspectingOrder.customerAddress}</p>
              </div>

              {inspectingOrder.items && inspectingOrder.items.length > 0 && (
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                  <span className="text-[11px] text-zinc-500 block">Food Items to Pick Up:</span>
                  <div className="divide-y divide-white/5">
                    {inspectingOrder.items.map((it, idx) => (
                      <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                        <span className="text-zinc-200">
                          {it.quantity}x {it.name}
                        </span>
                        <span className="text-zinc-400">₹{it.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  onAcceptRequest(inspectingOrder.orderId);
                  setInspectingOrder(null);
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] text-white font-bold text-xs shadow-lg shadow-[#F47B20]/25 transition cursor-pointer"
              >
                Accept Delivery Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
