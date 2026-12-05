import React, { useState, useEffect } from 'react';
import {
  Bike,
  Store,
  User,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShoppingBag,
  Coins,
  AlertTriangle,
  Clock,
  RefreshCw,
  X
} from 'lucide-react';
import api from '../../api/axios';

export default function DeliveryActiveRunTab({
  activeOrder,
  onCompleteDelivery,
  onNavigateTab,
  onRefresh
}) {
  // Simplified 2-Phase Active Execution Lifecycle:
  // 1: ACCEPTED_DELIVERY (Partner accepted -> Go to restaurant & Confirm Food Picked Up)
  // 2: OUT_FOR_DELIVERY (Food picked up -> Deliver to customer, Confirm COD cash, Enter OTP)
  // 3: COMPLETED
  const resolvePhaseFromOrder = (ord) => {
    if (!ord) return 1;
    if (ord.orderStatus === 'DELIVERED' || ord.deliveryStatus === 'DELIVERY_COMPLETED') return 3;
    if (ord.orderStatus === 'OUT_FOR_DELIVERY' || ord.deliveryStatus === 'FOOD_PICKED_UP') return 2;
    return 1;
  };

  const [currentStep, setCurrentStep] = useState(() => resolvePhaseFromOrder(activeOrder));
  const [checkedItems, setCheckedItems] = useState({});
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [stepLoading, setStepLoading] = useState(false);
  const [cashLoading, setCashLoading] = useState(false);
  const [cashCollected, setCashCollected] = useState(activeOrder?.paymentStatus === 'COMPLETED');

  // Issue reporting state
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [issueReason, setIssueReason] = useState('');
  const [issueSuccess, setIssueSuccess] = useState('');
  const [issueSubmitting, setIssueSubmitting] = useState(false);

  useEffect(() => {
    if (!activeOrder) return;
    setCurrentStep(resolvePhaseFromOrder(activeOrder));
    setCashCollected(activeOrder.paymentStatus === 'COMPLETED');
  }, [activeOrder?.orderId, activeOrder?.id, activeOrder?.orderStatus, activeOrder?.deliveryStatus, activeOrder?.paymentStatus]);

  if (!activeOrder && currentStep !== 3) {
    return (
      <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-zinc-500">
          <Bike className="w-8 h-8 text-zinc-500" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-white">You do not have any active deliveries</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            When you accept a request from New Delivery Requests, your Accepted Delivery details and Confirm Food Picked Up action will appear here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('requests')}
          className="px-5 py-2.5 rounded-xl bg-[#F47B20] text-white text-xs font-bold hover:bg-[#ea580c] transition cursor-pointer"
        >
          View New Delivery Requests
        </button>
      </div>
    );
  }

  const order = activeOrder || {};
  const orderId = order.orderId || order.id;
  const isCod = order.paymentMethod === 'CASH_ON_DELIVERY';
  const amountToCollect = order.pricing?.finalAmount || order.finalAmount || 0;

  const customerAddressStr =
    order.customerAddress ||
    (order.deliveryAddress
      ? `${order.deliveryAddress.street || ''}${order.deliveryAddress.city ? ', ' + order.deliveryAddress.city : ''}`
      : 'Customer Address');

  const restaurantCoords =
    order.restaurantLatitude && order.restaurantLongitude
      ? `${order.restaurantLatitude},${order.restaurantLongitude}`
      : encodeURIComponent(order.restaurantAddress || order.restaurantName || 'Bengaluru');

  const customerCoords =
    order.deliveryAddress?.latitude && order.deliveryAddress?.longitude
      ? `${order.deliveryAddress.latitude},${order.deliveryAddress.longitude}`
      : encodeURIComponent(customerAddressStr);

  const googleMapsUrl =
    currentStep === 1
      ? `https://www.google.com/maps/dir/?api=1&destination=${restaurantCoords}`
      : `https://www.google.com/maps/dir/?api=1&destination=${customerCoords}`;

  const handleToggleItemCheck = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOtpChange = (index, val) => {
    if (val.length > 1) val = val.slice(-1);
    const updated = [...otpDigits];
    updated[index] = val;
    setOtpDigits(updated);
    setOtpError('');

    if (val && index < 3) {
      const nextInput = document.getElementById(`delivery-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  // Phase 1 -> Phase 2: Confirm Food Picked Up (Strict Backend Validation)
  const handleConfirmPickup = async () => {
    if (!orderId || stepLoading) return;
    setStepLoading(true);
    setActionError('');
    try {
      await api.post(`/delivery/orders/${orderId}/pickup`);
      setCurrentStep(2);
      if (onRefresh) await onRefresh();
    } catch (e) {
      setActionError(e.response?.data?.message || 'Could not confirm food pickup. Please verify order state and try again.');
    } finally {
      setStepLoading(false);
    }
  };

  // Confirm Cash on Delivery Collection (Strict separation from delivery completion)
  const handleConfirmCashCollection = async () => {
    if (!orderId || cashLoading || cashCollected) return;
    setCashLoading(true);
    setActionError('');
    try {
      await api.post(`/delivery/orders/${orderId}/collect-cash`);
      setCashCollected(true);
      if (onRefresh) await onRefresh();
    } catch (e) {
      setActionError(e.response?.data?.message || 'Could not confirm Cash on Delivery payment.');
    } finally {
      setCashLoading(false);
    }
  };

  // Phase 2 -> Completed: Verify OTP and Complete Delivery
  const handleVerifyOtpAndDeliver = async () => {
    if (isVerifying) return;
    const enteredOtp = otpDigits.join('');
    if (enteredOtp.length < 4) {
      setOtpError('Please enter the full 4-digit customer delivery OTP.');
      return;
    }

    if (isCod && !cashCollected) {
      setOtpError('Please confirm Cash on Delivery collection first before completing delivery.');
      return;
    }

    setIsVerifying(true);
    setOtpError('');
    setActionError('');

    try {
      if (onCompleteDelivery && orderId) {
        await onCompleteDelivery(orderId, enteredOtp);
      }
      setCurrentStep(3);
    } catch (e) {
      setOtpError(
        e.response?.data?.message ||
          'Invalid OTP or delivery could not be completed. Ask the customer for the exact 4-digit OTP.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  // Report Pickup / Delivery / COD Failure to Admin & Customer
  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    if (!issueReason.trim() || !orderId) return;
    setIssueSubmitting(true);
    try {
      const type = currentStep === 1 ? 'PICKUP_FAILED' : 'DELIVERY_FAILED';
      await api.post(`/delivery/orders/${orderId}/report-issue`, {
        type,
        reason: issueReason.trim()
      });
      setIssueSuccess('Issue reported to Admin and Customer. Order progress remains paused safely.');
      setIssueModalOpen(false);
      setIssueReason('');
      if (onRefresh) await onRefresh();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to report issue.');
    } finally {
      setIssueSubmitting(false);
    }
  };

  // Phase 3: Success Celebration
  if (currentStep === 3) {
    return (
      <div className="p-8 sm:p-12 rounded-2xl bg-[#141417] border border-emerald-500/30 text-center space-y-6 shadow-2xl">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-500/10">
          <Sparkles className="w-10 h-10 text-emerald-400" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Delivery Completed Successfully!
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            ₹{order.deliveryFeeEarned || 35.0} Added to Your Earnings
          </h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Great job! Order {order.orderNumber} was delivered to {order.customerName}. Your earnings and completed deliveries have been updated.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setCurrentStep(1);
              onNavigateTab('requests');
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] text-white font-bold text-xs shadow-lg shadow-[#F47B20]/25 transition cursor-pointer"
          >
            Ready for Next Delivery
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('earnings')}
            className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold text-xs border border-white/10 transition cursor-pointer"
          >
            View My Earnings
          </button>
        </div>
      </div>
    );
  }

  const formatStageTime = (ts) => {
    if (!ts) return null;
    try {
      return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return null;
    }
  };

  const stages = [
    { key: 'ACCEPTED_DELIVERY', label: 'Accepted Delivery', time: formatStageTime(order.partnerAcceptedAt) },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', time: formatStageTime(order.foodPickedUpAt) }
  ];

  const currentStageIndex = currentStep >= 2 ? 1 : 0;

  return (
    <div className="space-y-6">
      {/* Header with Order Number */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentStep === 1 ? 'Accepted Delivery' : 'Out for Delivery'}
            </h2>
            <span className="font-mono text-xs text-[#F47B20] font-bold">
              {order.orderNumber}
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-normal">
            {currentStep === 1
              ? 'Head to the restaurant, collect the prepared food, and confirm pickup'
              : 'Deliver food to the customer, confirm cash collection, and verify 4-digit OTP'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-200 font-semibold border border-white/10 transition"
          >
            <Navigation className="w-3.5 h-3.5 text-[#F47B20]" />
            <span>Open Navigation</span>
          </a>

          <div className="text-right">
            <span className="text-[11px] text-zinc-400 block">Your Guaranteed Pay</span>
            <span className="text-lg font-bold text-[#D6A34A] tabular-nums">
              ₹{order.deliveryFeeEarned || 35.0}
            </span>
          </div>
        </div>
      </div>

      {/* 2-Action Order Tracking Status Stepper (Styled like Customer Order Tracking) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#F47B20]" />
            <span>Order Tracking Status</span>
          </h3>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#F47B20] font-bold transition cursor-pointer"
              title="Refresh tracking status"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          )}
        </div>

        <div className="relative">
          {/* Progress Bar Line between Step 1 & Step 2 circles */}
          <div className="hidden sm:block absolute top-4 left-1/4 right-1/4 h-1 bg-white/10">
            <div
              className="h-full bg-[#F47B20] transition-all duration-500"
              style={{
                width: `${(Math.max(0, currentStageIndex) / (stages.length - 1)) * 100}%`
              }}
            />
          </div>

          {/* Strictly Partner Actions: Accepted Delivery -> Out for Delivery */}
          <div className="grid grid-cols-2 gap-4 relative z-10">
            {stages.map((stage, idx) => {
              const isPassed = currentStageIndex >= idx;
              const isCurrent = currentStageIndex === idx;
              return (
                <div key={stage.key} className="flex flex-col items-center text-center space-y-1.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition ${
                      isPassed
                        ? 'bg-[#F47B20] text-white shadow-md shadow-[#F47B20]/30'
                        : 'bg-zinc-800 text-zinc-500'
                    } ${isCurrent ? 'ring-4 ring-[#F47B20]/25' : ''}`}
                  >
                    {isPassed && !isCurrent ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span
                    className={`text-xs leading-tight font-bold ${
                      isPassed ? 'text-white' : 'text-zinc-500'
                    }`}
                  >
                    {stage.label}
                  </span>
                  {stage.time && isPassed && (
                    <span className="text-[10px] font-semibold text-emerald-400 tabular-nums">
                      {stage.time}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {issueSuccess && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{issueSuccess}</span>
        </div>
      )}

      {/* PHASE 1: ACCEPTED DELIVERY -> CONFIRM FOOD PICKED UP */}
      {currentStep === 1 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-[#F47B20]" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                  Accepted Delivery • Step 1 of 2
                </span>
                <h3 className="text-base font-bold text-white">
                  Pick Up Prepared Food from Restaurant
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIssueModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-[11px] font-semibold cursor-pointer"
            >
              Report Pickup Issue
            </button>
          </div>

          {/* Restaurant Pickup & Customer Delivery Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                    Pickup From
                  </span>
                  <h4 className="text-sm font-bold text-white mt-0.5">{order.restaurantName}</h4>
                  <p className="text-xs text-zinc-400">{order.restaurantAddress}</p>
                </div>
                <a
                  href={`tel:${order.restaurantPhone || '+91 80 2667 7588'}`}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-emerald-300 font-mono font-semibold border border-white/10 flex items-center gap-1.5 shrink-0"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{order.restaurantPhone || '+91 80 2667 7588'}</span>
                </a>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Deliver To
              </span>
              <h4 className="text-sm font-bold text-white">{order.customerName}</h4>
              <p className="text-xs text-zinc-400">{customerAddressStr}</p>
            </div>
          </div>

          {/* Items Package Checklist */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2.5">
            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-[#F47B20]" />
              <span>Order Details ({order.items?.length || order.itemCount || 1} items):</span>
            </span>
            {order.items && order.items.length > 0 ? (
              <div className="divide-y divide-white/5">
                {order.items.map((it, idx) => (
                  <label
                    key={idx}
                    className="py-2 flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span className="text-zinc-200">
                      <strong>{it.quantity}x</strong> {it.name}
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(checkedItems[it.itemId || idx])}
                      onChange={() => handleToggleItemCheck(it.itemId || idx)}
                      className="w-4 h-4 rounded text-[#F47B20] cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-400">
                Complete food package prepared by {order.restaurantName}.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleConfirmPickup}
            disabled={stepLoading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-[#F47B20]/25 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{stepLoading ? 'Confirming Pickup...' : 'Confirm Food Picked Up'}</span>
          </button>
        </div>
      )}

      {/* PHASE 2: OUT FOR DELIVERY -> CASH COLLECTION & OTP COMPLETION */}
      {currentStep === 2 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-400" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Out for Delivery • Step 2 of 2
                </span>
                <h3 className="text-base font-bold text-white">
                  Deliver to Customer & Complete Order
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIssueModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-[11px] font-semibold cursor-pointer"
            >
              Report Delivery Issue
            </button>
          </div>

          {/* Customer Info Card */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white">{order.customerName}</h4>
                <p className="text-xs text-zinc-300 pt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#F47B20] shrink-0" />
                  <span>{customerAddressStr}</span>
                </p>
                {order.specialInstructions && (
                  <p className="text-[11px] text-[#D6A34A] pt-1">
                    Note: "{order.specialInstructions}"
                  </p>
                )}
              </div>
              <a
                href={`tel:${order.customerPhone || '+91 98450 12345'}`}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-emerald-300 font-mono font-semibold border border-white/10 flex items-center gap-1.5 shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{order.customerPhone || '+91 98450 12345'}</span>
              </a>
            </div>
          </div>

          {/* Cash Collection Section (Strictly separate from delivery completion) */}
          {isCod && amountToCollect > 0 && (
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#D6A34A]" />
                  <span>Cash on Delivery Amount to Collect:</span>
                </span>
                <span className="text-base font-bold text-white tabular-nums">
                  ₹{Number(amountToCollect).toFixed(2)}
                </span>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleConfirmCashCollection}
                  disabled={cashCollected || cashLoading}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    cashCollected
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : 'bg-amber-500 text-black hover:bg-amber-400'
                  }`}
                >
                  {cashCollected ? '✓ Cash Collected' : cashLoading ? 'Recording Cash...' : 'Confirm Cash Received'}
                </button>
              </div>
            </div>
          )}

          {/* OTP Entry */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 block text-center">
              Ask customer for their 4-digit Delivery OTP:
            </label>
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <input
                  key={idx}
                  id={`delivery-otp-${idx}`}
                  type="text"
                  maxLength={1}
                  value={otpDigits[idx]}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="w-12 h-12 text-center text-xl font-bold bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:border-[#F47B20]"
                />
              ))}
            </div>
          </div>

          {otpError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 text-center">
              {otpError}
            </div>
          )}

          <button
            type="button"
            onClick={handleVerifyOtpAndDeliver}
            disabled={isVerifying || (isCod && !cashCollected)}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {isVerifying ? (
              <span>Verifying OTP and Completing...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify OTP & Complete Delivery</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Report Issue Modal */}
      {issueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitIssue}
            className="w-full max-w-sm p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span>{currentStep === 1 ? 'Report Pickup Issue' : 'Report Delivery / COD Issue'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIssueModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              Admin and the customer will be notified immediately. The order will not advance until resolved.
            </p>
            <textarea
              rows={3}
              required
              value={issueReason}
              onChange={(e) => setIssueReason(e.target.value)}
              placeholder={
                currentStep === 1
                  ? 'e.g., Restaurant closed, order items unavailable...'
                  : 'e.g., Customer unreachable, COD payment issue...'
              }
              className="w-full p-3 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIssueModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-zinc-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={issueSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                {issueSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
