import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import ReviewModal from '../components/ReviewModal';
import InvoiceModal from '../components/InvoiceModal';
import SupportModal from '../components/SupportModal';
import {
  CheckCircle,
  Clock,
  MapPin,
  Bike,
  Store,
  Receipt,
  AlertTriangle,
  ArrowLeft,
  XCircle,
  CreditCard,
  RefreshCw,
  ShoppingBag,
  Phone,
  MessageSquare,
  Play,
  RotateCcw,
  Star,
  Download,
  HelpCircle,
  ShieldCheck,
  Navigation
} from 'lucide-react';

// Custom Leaflet Icons
const restaurantIcon = L.divIcon({
  className: 'custom-leaflet-marker',
  html: `<div style="background-color:#ea580c;color:white;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(234,88,12,0.45);border:2.5px solid white;font-size:16px;">🏪</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const homeIcon = L.divIcon({
  className: 'custom-leaflet-marker',
  html: `<div style="background-color:#16a34a;color:white;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(22,163,74,0.45);border:2.5px solid white;font-size:16px;">🏠</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const riderIcon = L.divIcon({
  className: 'custom-leaflet-marker',
  html: `<div style="background-color:#2563eb;color:white;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 7px rgba(37,99,235,0.25);border:2.5px solid white;font-size:18px;">🛵</div>`,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { clearCart, addToCart } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Changed my mind');

  // Modals state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [contactPartnerModal, setContactPartnerModal] = useState(null); // 'call' | 'msg' | null

  useEffect(() => {
    fetchOrder(false);
    const interval = setInterval(() => {
      fetchOrder(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrder = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const res = await api.get(`/orders/${orderId}`);
      setOrder(res.data);
    } catch (err) {
      console.error('Failed to fetch order:', err);
      if (!isBackground) setError('Could not retrieve order details.');
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await api.post(`/orders/${orderId}/cancel`, {
        reason: cancelReason,
      });
      setOrder(res.data);
      setCancelModalOpen(false);
    } catch (err) {
      console.error('Failed to cancel order:', err);
      alert(err.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  // 1-Click Reorder
  const handleReorder = () => {
    if (!order || !order.items) return;
    clearCart();
    const mockRest = {
      id: order.restaurantId,
      name: order.restaurantName,
      address: order.restaurantAddress,
    };
    order.items.forEach((item) => {
      addToCart(
        {
          id: item.itemId,
          name: item.name,
          price: item.price,
          isVeg: item.isVeg,
        },
        mockRest,
        item.quantity,
        item.specialInstructions
      );
    });
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
        <p className="text-xs text-gray-500 font-medium">Fetching order receipt & live tracking...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-white/10 shadow-sm space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">{error || 'Order Not Found'}</h2>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white rounded-xl text-xs font-bold hover:bg-brand-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === 'CANCELLED';
  const isDelivered = order.orderStatus === 'DELIVERED';
  const isOutForDelivery = order.orderStatus === 'OUT_FOR_DELIVERY';
  const canCancel = order.orderStatus === 'ORDER_PLACED';

  const formatStageTime = (ts) => {
    if (!ts) return null;
    try {
      return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return null;
    }
  };

  const stages = [
    { key: 'ORDER_PLACED', label: 'Order Placed', time: formatStageTime(order.createdAt) },
    { key: 'RESTAURANT_ACCEPTED', label: 'Restaurant Accepted', time: formatStageTime(order.restaurantAcceptedAt) },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', time: formatStageTime(order.foodPickedUpAt) },
    { key: 'DELIVERED', label: 'Delivered', time: formatStageTime(order.deliveredAt) },
  ];

  // Map internal or legacy states strictly into the 4 customer-facing stages
  const normalizedCustomerStatus =
    order.orderStatus === 'PREPARING' || order.orderStatus === 'FOOD_READY'
      ? 'RESTAURANT_ACCEPTED'
      : order.orderStatus;

  const currentStageIndex = stages.findIndex((s) => s.key === normalizedCustomerStatus);

  // Map Coordinates Calculation (Real Coordinates Only)
  const restPos = [
    order.restaurantLatitude || 12.9716,
    order.restaurantLongitude || 77.5946,
  ];

  const destPos = [
    order.deliveryAddress?.latitude || 12.9352,
    order.deliveryAddress?.longitude || 77.6245,
  ];

  const hasRealRiderGps =
    order.deliveryPartnerLatitude != null && order.deliveryPartnerLongitude != null;

  const riderPos = hasRealRiderGps
    ? [order.deliveryPartnerLatitude, order.deliveryPartnerLongitude]
    : null;

  const mapCenter = [
    (restPos[0] + destPos[0]) / 2,
    (restPos[1] + destPos[1]) / 2,
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Banner */}
      <div
        className={`p-6 sm:p-8 rounded-3xl border shadow-sm text-center space-y-3 ${
          isCancelled
            ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/40 text-red-900 dark:text-red-200'
            : isDelivered
            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/60 dark:border-emerald-900/40 text-emerald-950 dark:text-emerald-200'
            : 'bg-gradient-to-r from-brand-50 via-amber-50 to-orange-50 dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border-brand-200/60 dark:border-white/10 text-gray-900 dark:text-white'
        }`}
      >
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto shadow-sm">
          {isCancelled ? (
            <XCircle className="w-14 h-14 text-red-500" />
          ) : isDelivered ? (
            <CheckCircle className="w-14 h-14 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-lg shadow-brand-500/30 animate-pulse">
              <Bike className="w-7 h-7" />
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {isCancelled
              ? 'Order Cancelled'
              : isDelivered
              ? 'Order Delivered Successfully!'
              : isOutForDelivery
              ? 'Your Food is Out for Delivery!'
              : normalizedCustomerStatus === 'RESTAURANT_ACCEPTED'
              ? 'Restaurant Accepted Your Order!'
              : 'Order Placed Successfully!'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 max-w-lg mx-auto">
            {isCancelled
              ? `Reason: ${order.cancellationReason || 'Cancelled by restaurant or customer'}`
              : isDelivered
              ? `Delivered to ${order.deliveryAddress?.street || 'your address'}. Bon appétit!`
              : isOutForDelivery
              ? `${order.deliveryPartnerName || 'Your delivery partner'} has picked up your food and is heading to your address.`
              : normalizedCustomerStatus === 'RESTAURANT_ACCEPTED'
              ? order.deliveryPartnerName
                ? `${order.restaurantName} accepted your order. ${order.deliveryPartnerName} is assigned and heading to the restaurant to collect your food.`
                : `${order.restaurantName} accepted your order and is preparing your food. A delivery partner is being assigned.`
              : `Your order has been received and sent to ${order.restaurantName || 'the restaurant'}. Waiting for restaurant acceptance.`}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-2xl shadow-xs text-xs font-bold text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-white/5">
          <span className="text-brand-600 dark:text-brand-400">
            {order.paymentMethod === 'CASH_ON_DELIVERY'
              ? `COD: ₹${order.pricing?.finalAmount?.toFixed(2)} (${order.paymentStatus})`
              : `Paid: ₹${order.pricing?.finalAmount?.toFixed(2)}`}
          </span>
        </div>
      </div>

      {/* Unresolved Issue Alert Banner if reported */}
      {(() => {
        const activePartnerName = order.deliveryPartnerName || order.assignedPartnerName;
        const visibleIssues = (order.issueReports || []).filter((iss) => {
          if (iss.resolved) return false;
          if (iss.type === 'NO_PARTNER_AVAILABLE' && (activePartnerName || isOutForDelivery)) {
            return false;
          }
          if (
            iss.reportedBy === 'DELIVERY_PARTNER' &&
            order.deliveryPartnerName &&
            iss.message &&
            !iss.message.toLowerCase().includes(order.deliveryPartnerName.toLowerCase())
          ) {
            return false;
          }
          return true;
        });
        if (isDelivered || isCancelled || visibleIssues.length === 0) return null;
        return (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold">Live Order Update Alert</h4>
              {visibleIssues.map((iss, idx) => (
                <p key={idx}>{iss.message}</p>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Real-time 4-Stage Order Tracking Status Stepper */}
      {!isCancelled && (
        <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-6 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-500" /> Order Tracking Status
            </h2>

            <button
              onClick={() => fetchOrder(false)}
              className="inline-flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400 hover:text-brand-600 font-bold transition p-1.5 cursor-pointer"
              title="Refresh order details"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="relative">
            {/* Progress Bar Line */}
            <div className="hidden sm:block absolute top-4 left-0 right-0 h-1 bg-gray-100 dark:bg-slate-800 -z-0">
              <div
                className="h-full bg-brand-500 transition-all duration-500"
                style={{
                  width: `${(Math.max(0, currentStageIndex) / (stages.length - 1)) * 100}%`,
                }}
              ></div>
            </div>

            {/* Strictly 4 Main Stages */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
              {stages.map((stage, idx) => {
                const isPassed = currentStageIndex >= idx;
                const isCurrent = currentStageIndex === idx;

                return (
                  <div key={stage.key} className="flex flex-col items-center text-center space-y-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition ${
                        isPassed
                          ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                          : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500'
                      } ${isCurrent ? 'ring-4 ring-brand-100 dark:ring-brand-950' : ''}`}
                    >
                      {isPassed && !isCurrent ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-xs leading-tight font-bold ${
                        isPassed ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {stage.label}
                    </span>
                    {stage.time && isPassed && (
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {stage.time}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery OTP Banner (Displayed cleanly when order is Out for Delivery) */}
          {isOutForDelivery && order.deliveryOtp && (
            <div className="p-4 rounded-2xl bg-orange-50 dark:bg-slate-800/95 border border-orange-200 dark:border-orange-500/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F47B20] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                    Delivery Verification OTP
                  </h4>
                  <p className="text-[11px] text-gray-600 dark:text-gray-300">
                    Share this 4-digit OTP with your delivery partner upon receiving your food.
                  </p>
                </div>
              </div>
              <span className="px-4 py-2 rounded-xl bg-white dark:bg-slate-950 border border-orange-300 dark:border-orange-500/40 font-mono text-lg font-black tracking-widest text-orange-600 dark:text-[#F47B20]">
                {order.deliveryOtp}
              </span>
            </div>
          )}

          {canCancel && (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 font-bold border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/30 px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Cancel Order
              </button>
            </div>
          )}
        </div>
      )}

      {/* Delivery Partner Status Card & Live Map (Live Map appears ONLY when OUT_FOR_DELIVERY) */}
      {!isCancelled && !isDelivered && (
        <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-5 backdrop-blur-md overflow-hidden">
          {isOutForDelivery && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-brand-500" /> Live Delivery Partner Location & Route
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {hasRealRiderGps
                      ? `Tracking live transit from ${order.restaurantName} to your address`
                      : `Route from ${order.restaurantName} to your address (awaiting partner live GPS update)`}
                  </p>
                </div>

                {order.estimatedDeliveryTimeMinutes > 0 && (
                  <div className="flex items-center gap-2 bg-brand-50 dark:bg-brand-950/60 border border-brand-200/50 dark:border-brand-900/40 px-3 py-1.5 rounded-xl">
                    <Clock className="w-3.5 h-3.5 text-brand-500" />
                    <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
                      ETA: ~{order.estimatedDeliveryTimeMinutes} Mins
                    </span>
                  </div>
                )}
              </div>

              {/* Leaflet Map (Shown strictly during OUT_FOR_DELIVERY with real GPS only) */}
              <div className="relative h-72 w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 z-0">
                <MapContainer
                  center={mapCenter}
                  zoom={13}
                  scrollWheelZoom={false}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* 1. Restaurant Marker */}
                  <Marker position={restPos} icon={restaurantIcon}>
                    <Popup>
                      <div className="text-xs p-1">
                        <strong className="block text-brand-600 font-bold">{order.restaurantName}</strong>
                        <span className="text-gray-600">{order.restaurantAddress}</span>
                      </div>
                    </Popup>
                  </Marker>

                  {/* 2. Customer Delivery Destination Marker */}
                  <Marker position={destPos} icon={homeIcon}>
                    <Popup>
                      <div className="text-xs p-1">
                        <strong className="block text-emerald-600 font-bold">Delivery Address</strong>
                        <span className="text-gray-600">{order.deliveryAddress?.street}</span>
                      </div>
                    </Popup>
                  </Marker>

                  {/* 3. Real Rider Marker (Only plotted when real partner coordinates exist) */}
                  {order.deliveryPartnerName && hasRealRiderGps && (
                    <Marker position={riderPos} icon={riderIcon}>
                      <Popup>
                        <div className="text-xs p-1">
                          <strong className="block text-blue-600 font-bold">{order.deliveryPartnerName}</strong>
                          <span className="text-gray-600">{order.deliveryPartnerVehicle || 'Delivery Partner'}</span>
                        </div>
                      </Popup>
                    </Marker>
                  )}

                  {/* Connecting Polyline Route */}
                  <Polyline
                    positions={hasRealRiderGps ? [restPos, riderPos, destPos] : [restPos, destPos]}
                    color="#ea580c"
                    weight={4}
                    opacity={0.8}
                    dashArray="8, 8"
                  />
                </MapContainer>
              </div>
            </>
          )}

          {/* Delivery Partner Details & Status Card */}
          {order.deliveryPartnerName ? (
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-500/20">
                  <Bike className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                      {order.deliveryPartnerName}
                    </h4>
                    {order.deliveryPartnerRating && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Star className="w-3 h-3 fill-current" />
                        {order.deliveryPartnerRating}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {order.deliveryPartnerVehicle || 'Delivery Partner'} • {isOutForDelivery ? 'Picked up food & on the way' : 'Assigned — Heading to restaurant'}
                  </p>
                </div>
              </div>

              {/* Quick Action & Direct Contact Number */}
              <div className="flex items-center gap-2">
                {order.deliveryPartnerPhone ? (
                  <a
                    href={`tel:${order.deliveryPartnerPhone}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border border-gray-200 dark:border-white/10 hover:bg-gray-50 rounded-xl text-xs font-mono font-bold transition shadow-xs"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{order.deliveryPartnerPhone}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/50 dark:bg-slate-900 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-white/10 rounded-xl text-xs font-semibold">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>Phone unavailable</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setContactPartnerModal('msg')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-white/10 hover:bg-gray-50 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                  <span>Message</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center font-bold shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                  {normalizedCustomerStatus === 'RESTAURANT_ACCEPTED'
                    ? 'Assigning Nearby Delivery Partner'
                    : 'Awaiting Restaurant Acceptance'}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {normalizedCustomerStatus === 'RESTAURANT_ACCEPTED'
                    ? 'The restaurant is preparing your order while FoodWala automatically dispatches the nearest online delivery partner.'
                    : 'A nearby verified delivery partner will be automatically dispatched as soon as the restaurant accepts your order.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two Column Layout: Order Items & Delivery Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Ordered Items & Bill Summary */}
        <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-brand-500" />
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{order.restaurantName}</h3>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">{order.restaurantAddress}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReorder}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 bg-brand-50 dark:bg-brand-950/60 px-2.5 py-1 rounded-xl transition"
              title="Add all items to cart and reorder"
            >
              <RotateCcw className="w-3 h-3" /> Reorder
            </button>
          </div>

          {/* Items */}
          <div className="divide-y divide-gray-100 dark:divide-white/10 max-h-64 overflow-y-auto pr-1">
            {order.items?.map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3.5 h-3.5 border-2 flex items-center justify-center rounded-xs ${
                      item.isVeg ? 'border-emerald-600' : 'border-red-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                      }`}
                    ></span>
                  </span>
                  <div>
                    <span className="font-bold text-gray-800 dark:text-gray-200">{item.name}</span>
                    <span className="text-gray-400 ml-1.5">x {item.quantity}</span>
                    {item.specialInstructions && (
                      <p className="text-[11px] text-brand-600 dark:text-brand-400 italic">
                        "{item.specialInstructions}"
                      </p>
                    )}
                  </div>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">₹{item.subtotal?.toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Pricing Summary */}
          {order.pricing && (
            <div className="pt-3 border-t border-gray-100 dark:border-white/10 space-y-2 text-xs text-gray-600 dark:text-gray-300">
              <div className="flex justify-between">
                <span>Item Total</span>
                <span>₹{order.pricing.itemTotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>₹{order.pricing.deliveryFee?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span>₹{order.pricing.tax?.toFixed(2)}</span>
              </div>
              {order.pricing.discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>Discount</span>
                  <span>- ₹{order.pricing.discount?.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-gray-200 dark:border-white/10 flex justify-between font-black text-sm text-gray-900 dark:text-white">
                <span>Total Paid</span>
                <span className="text-brand-600 dark:text-brand-400">₹{order.pricing.finalAmount?.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Delivery & Payment Details */}
        <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-5 backdrop-blur-md">
          {/* Delivery Address */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-500" /> Delivery Address
            </h3>
            {order.deliveryAddress ? (
              <div className="text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-2xl space-y-1">
                <span className="font-bold uppercase text-[10px] bg-brand-100 dark:bg-brand-950 text-brand-800 dark:text-brand-300 px-2 py-0.5 rounded">
                  {order.deliveryAddress.type || 'HOME'}
                </span>
                <p className="font-bold text-gray-900 dark:text-white pt-1">{order.deliveryAddress.street}</p>
                <p className="text-gray-500 dark:text-gray-400">
                  {order.deliveryAddress.city}, {order.deliveryAddress.postalCode || order.deliveryAddress.zipCode}
                </p>
                {order.customerPhone && (
                  <p className="text-gray-500 dark:text-gray-400 text-[11px]">Phone: {order.customerPhone}</p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500">No address stored.</p>
            )}
          </div>

          {/* Delivery Note */}
          {order.specialInstructions && (
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                Rider Delivery Note
              </h3>
              <p className="text-xs text-gray-700 dark:text-gray-300 bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-900/40 p-3 rounded-2xl">
                "{order.specialInstructions}"
              </p>
            </div>
          )}

          {/* Payment Status */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-brand-500" /> Payment Information
            </h3>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/60 rounded-2xl text-xs">
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{order.paymentMethod}</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Txn ID: {order.transactionId}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                  order.paymentStatus === 'COMPLETED'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    : order.paymentStatus === 'REFUNDED'
                    ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Advanced Customer Action Buttons */}
          <div className="pt-2 grid grid-cols-2 gap-2">
            {/* Invoice Download */}
            <button
              type="button"
              onClick={() => setInvoiceModalOpen(true)}
              className="py-2.5 px-3 flex items-center justify-center gap-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-bold transition shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tax Invoice</span>
            </button>

            {/* Support / Help */}
            <button
              type="button"
              onClick={() => setSupportModalOpen(true)}
              className="py-2.5 px-3 flex items-center justify-center gap-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-bold transition shadow-xs"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
              <span>Order Help</span>
            </button>

            {/* One-Time Rate Order Button (if delivered) */}
            {isDelivered && (
              order.reviewed || order.isReviewed ? (
                <div className="col-span-2 py-3 px-4 flex items-center justify-center gap-2 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-bold">
                  <CheckCircle className="w-4 h-4" />
                  <span>Rating Submitted (Thank You!)</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(true)}
                  className="col-span-2 py-3 px-4 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs font-black shadow-md shadow-orange-500/25 transition cursor-pointer"
                >
                  <Star className="w-4 h-4 fill-white" />
                  <span>Rate Restaurant & Delivery Partner</span>
                </button>
              )
            )}

            {/* Order More Food */}
            <Link
              to="/"
              className="col-span-2 py-3 text-center bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              Order More Food
            </Link>
          </div>
        </div>
      </div>

      {/* Cancel Order Confirmation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-gray-100 dark:border-white/10">
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Cancel this order?</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Since the kitchen has not accepted the order yet, you can cancel and get an immediate refund.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 uppercase">
                Select Reason
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white"
              >
                <option value="Changed my mind">Changed my mind</option>
                <option value="Ordered by mistake">Ordered by mistake</option>
                <option value="Selected wrong delivery address">Selected wrong delivery address</option>
                <option value="Delivery time is too long">Delivery time is too long</option>
                <option value="Other">Other reason</option>
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="flex-1 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Partner Message Modal */}
      {contactPartnerModal === 'msg' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-gray-100 dark:border-white/10 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Message Delivery Partner
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Send quick instructions to {order.deliveryPartnerName || 'Assigned Partner'}
              </p>
            </div>

            <input
              type="text"
              placeholder="e.g. Please leave package at door..."
              className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl"
            />

            <button
              type="button"
              onClick={() => setContactPartnerModal(null)}
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl shadow-md transition"
            >
              Send Message
            </button>
          </div>
        </div>
      )}

      {/* Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        order={order}
        onSuccess={fetchOrder}
      />

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        order={order}
      />

      {/* Support / Complaint Modal */}
      <SupportModal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        defaultOrderId={order.id}
      />
    </div>
  );
};

export default OrderConfirmationPage;
