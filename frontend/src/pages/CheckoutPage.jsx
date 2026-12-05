import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import AddressMapModal from '../components/AddressMapModal';
import {
  MapPin,
  Plus,
  Clock,
  ShieldCheck,
  CreditCard,
  Banknote,
  QrCode,
  Building,
  Wallet,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Trash2,
  Minus,
  Sparkles,
  ShoppingBag
} from 'lucide-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems,
    restaurant,
    totalItemCount,
    itemTotal,
    tax,
    deliveryFee,
    finalAmount,
    updateQuantity,
    removeFromCart,
    clearCart
  } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoadingAddresses(true);
      const res = await api.get('/addresses');
      setAddresses(res.data);
      if (res.data.length > 0) {
        // Pick default address or first one
        const defaultAddr = res.data.find((a) => a.isDefault) || res.data[0];
        setSelectedAddress(defaultAddr);
      }
    } catch (err) {
      console.error('Failed to load user addresses:', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setOrderError('Please select or add a delivery address.');
      return;
    }

    if (cartItems.length === 0) {
      setOrderError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    setOrderError('');

    try {
      const payload = {
        restaurantId: restaurant?.id || restaurant?._id || 'foodwala-kitchen',
        items: cartItems.map((item) => ({
          itemId: item.itemId || item.id,
          name: item.name || '',
          quantity: item.quantity,
          specialInstructions: item.specialInstructions || '',
        })),
        deliveryAddress: selectedAddress,
        paymentMethod: paymentMethod,
        couponCode: null,
        specialInstructions: deliveryNote || null,
      };

      const res = await api.post('/orders', payload);
      const createdOrder = res.data;

      // Clear local cart
      clearCart();

      // Navigate to order confirmation
      navigate(`/orders/${createdOrder.id}`);
    } catch (err) {
      console.error('Order placement failed:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to place order. Please try again.';
      setOrderError(msg);
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-gray-900">Your Cart is Empty</h2>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Explore authentic Bengaluru eateries and add your favorite dishes to get started!
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand-500 text-white font-bold text-xs rounded-xl shadow-md hover:bg-brand-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 sm:pt-28 pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Cart
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Checkout & Order</h1>
      </div>

      {orderError && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-2xl flex items-center justify-between gap-3 text-red-700 dark:text-red-300 text-xs">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{orderError}</span>
          </div>
          {(orderError.toLowerCase().includes('not found') || orderError.toLowerCase().includes('cart')) && (
            <button
              onClick={() => {
                clearCart();
                setOrderError('');
                navigate('/restaurants');
              }}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs transition flex-shrink-0"
            >
              Reset Cart
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Address, Order Items & Payment Methods (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Delivery Address Card */}
          <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-4 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-xs">
                  1
                </div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white">Delivery Address</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 px-3 py-1.5 rounded-xl transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Address
              </button>
            </div>

            {loadingAddresses ? (
              <div className="py-4 text-xs text-gray-400 dark:text-gray-500">Loading saved addresses...</div>
            ) : addresses.length === 0 ? (
              <div className="p-4 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-2xl text-xs text-amber-800 dark:text-amber-300 space-y-2">
                <p>You have no saved addresses yet. Please add a delivery address in Bengaluru to proceed.</p>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className="px-4 py-2 bg-brand-500 text-white font-bold rounded-xl text-xs shadow-sm hover:bg-brand-600"
                >
                  Add Delivery Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const isSelected = selectedAddress?.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddress(addr)}
                      className={`p-4 rounded-2xl border cursor-pointer transition relative ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/30 shadow-xs'
                          : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-3 right-3 text-brand-600 dark:text-brand-400">
                          <CheckCircle className="w-5 h-5 fill-brand-600 dark:fill-brand-500 text-white" />
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800 dark:text-gray-200">
                        <MapPin className="w-3.5 h-3.5 text-brand-500" />
                        <span className="uppercase tracking-wider">{addr.label || addr.type || 'HOME'}</span>
                        {(addr.default || addr.isDefault) && (
                          <span className="text-[10px] bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-1.5 py-0.5 rounded font-black">
                            DEFAULT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-700 dark:text-gray-300 font-medium mt-1">
                        {addr.street}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {addr.city}{(addr.zipCode || addr.postalCode) ? ` • ${addr.zipCode || addr.postalCode}` : ''}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Review Cart Items */}
          <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-4 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-xs">
                  2
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white">Order Items</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">From {restaurant?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/cart"
                  className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-bold transition"
                >
                  Edit in Cart
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-red-500 hover:text-red-700 font-bold transition flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear Cart
                </button>
              </div>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-white/10">
              {cartItems.map((item) => (
                <div key={item.itemId} className="py-3 flex items-center justify-between gap-4">
                  {/* Left: Veg icon + item details */}
                  <div className="flex items-center gap-3">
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
                      <p className="text-xs font-bold text-gray-900 dark:text-white">{item.name}</p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">₹{item.price} each</p>
                      {item.specialInstructions && (
                        <p className="text-[11px] text-brand-600 dark:text-brand-400 italic">
                          "{item.specialInstructions}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Quantity controls + line total */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-lg px-2 py-1 text-xs font-bold text-gray-900 dark:text-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.itemId || item.id || item._id, item.quantity - 1)}
                        className="hover:text-brand-600 dark:hover:text-brand-400 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-4 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.itemId || item.id || item._id, item.quantity + 1)}
                        className="hover:text-brand-600 dark:hover:text-brand-400 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="w-16 text-right font-black text-xs text-gray-900 dark:text-white">
                      ₹{Math.round(item.price * item.quantity * 100) / 100}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery instructions note */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="e.g. Leave package with security guard, don't ring bell"
                className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Payment Method Card */}
          <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-4 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-xs">
                3
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white">Choose Payment Method</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Fast & 100% secure payment</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* UPI */}
              <div
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                  paymentMethod === 'UPI'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/30 shadow-xs'
                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-900 dark:text-white">UPI / QR Code</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Google Pay, PhonePe, Paytm</p>
                </div>
                {paymentMethod === 'UPI' && (
                  <CheckCircle className="w-4 h-4 fill-brand-600 dark:fill-brand-500 text-white" />
                )}
              </div>

              {/* CARD */}
              <div
                onClick={() => setPaymentMethod('CARD')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                  paymentMethod === 'CARD'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/30 shadow-xs'
                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-900 dark:text-white">Debit / Credit Cards</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Visa, Mastercard, RuPay</p>
                </div>
                {paymentMethod === 'CARD' && (
                  <CheckCircle className="w-4 h-4 fill-brand-600 dark:fill-brand-500 text-white" />
                )}
              </div>

              {/* NET BANKING */}
              <div
                onClick={() => setPaymentMethod('NET_BANKING')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                  paymentMethod === 'NET_BANKING'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/30 shadow-xs'
                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Building className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-900 dark:text-white">Net Banking</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">SBI, HDFC, ICICI, Axis & more</p>
                </div>
                {paymentMethod === 'NET_BANKING' && (
                  <CheckCircle className="w-4 h-4 fill-brand-600 dark:fill-brand-500 text-white" />
                )}
              </div>

              {/* WALLET */}
              <div
                onClick={() => setPaymentMethod('WALLET')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                  paymentMethod === 'WALLET'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/30 shadow-xs'
                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-900 dark:text-white">FoodieGo Wallet</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Instant 1-click checkout</p>
                </div>
                {paymentMethod === 'WALLET' && (
                  <CheckCircle className="w-4 h-4 fill-brand-600 dark:fill-brand-500 text-white" />
                )}
              </div>

              {/* CASH ON DELIVERY */}
              <div
                onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center gap-3 sm:col-span-2 ${
                  paymentMethod === 'CASH_ON_DELIVERY'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/30 shadow-xs'
                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
                  <Banknote className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-900 dark:text-white">Cash on Delivery (COD)</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Pay cash or UPI to rider at your doorstep</p>
                </div>
                {paymentMethod === 'CASH_ON_DELIVERY' && (
                  <CheckCircle className="w-4 h-4 fill-brand-600 dark:fill-brand-500 text-white" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Price Breakdown & Confirm CTA (5 cols) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Bill Summary Card */}
          <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-4 backdrop-blur-md">
            <h3 className="text-base font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-3">
              Bill Details
            </h3>

            <div className="space-y-2.5 text-xs text-gray-600 dark:text-gray-300 tabular-nums">
              <div className="flex justify-between">
                <span>Item Total ({totalItemCount} items)</span>
                <span className="font-semibold text-gray-900 dark:text-white">₹{Number(itemTotal || 0).toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span>Delivery Fee</span>
                {deliveryFee === 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold uppercase text-[11px]">FREE</span>
                ) : (
                  <span className="font-semibold text-gray-900 dark:text-white">₹{Number(deliveryFee || 0).toFixed(2)}</span>
                )}
              </div>

              <div className="flex justify-between">
                <span>Govt Taxes & Charges (5% GST)</span>
                <span className="font-semibold text-gray-900 dark:text-white">₹{Number(tax || 0).toFixed(2)}</span>
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-white/10 flex justify-between items-center text-sm font-bold text-gray-900 dark:text-white">
                <span>TO PAY</span>
                <span className="text-xl text-brand-600 dark:text-brand-400 font-bold">₹{Number(finalAmount || 0).toFixed(2)}</span>
              </div>
            </div>

            {/* Place Order CTA Button */}
            <button
              type="button"
              disabled={submitting || !selectedAddress}
              onClick={handlePlaceOrder}
              className={`w-full py-3.5 px-4 rounded-2xl text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-brand-500/25 transition transform active:scale-98 cursor-pointer ${
                submitting || !selectedAddress
                  ? 'bg-gray-400 dark:bg-slate-700 cursor-not-allowed'
                  : 'bg-brand-500 hover:bg-brand-600'
              }`}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing Order...
                </span>
              ) : (
                `Confirm & Pay ₹${Number(finalAmount || 0).toFixed(2)}`
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 dark:text-gray-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Safe and secure payments. 100% genuine restaurants.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Address Map Modal for adding a new address */}
      {showAddressModal && (
        <AddressMapModal
          isOpen={showAddressModal}
          onClose={() => setShowAddressModal(false)}
          onAddressSaved={(newAddress) => {
            setShowAddressModal(false);
            fetchAddresses();
            setSelectedAddress(newAddress);
          }}
        />
      )}
    </div>
  );
};

export default CheckoutPage;
