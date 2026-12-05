import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RestaurantConflictModal from '../components/RestaurantConflictModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  UtensilsCrossed,
  ShoppingBag,
  Receipt,
  Bike,
  MessageSquare
} from 'lucide-react';

const CartPage = () => {
  const {
    cartItems,
    restaurant,
    updateQuantity,
    removeFromCart,
    clearCart,
    updateItemInstructions,
    itemTotal,
    deliveryFee,
    tax,
    discount,
    finalAmount,
    totalItemCount
  } = useCart();

  const { user } = useAuth();
  const navigate = useNavigate();

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [editingInstructionId, setEditingInstructionId] = useState(null);
  const [instructionText, setInstructionText] = useState('');

  const handleProceedToCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
    } else {
      navigate('/checkout');
    }
  };

  const handleSaveInstruction = (itemId) => {
    updateItemInstructions(itemId, instructionText);
    setEditingInstructionId(null);
    setInstructionText('');
  };

  const startEditInstruction = (item) => {
    const id = item.itemId || item.id || item._id;
    setEditingInstructionId(id);
    setInstructionText(item.specialInstructions || '');
  };

  // =========================================================================
  // EMPTY CART STATE (Clean, Professional, Exact Headings)
  // =========================================================================
  if (cartItems.length === 0) {
    return (
      <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center selection:bg-[#F47B20] selection:text-white">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md mx-auto text-center space-y-6 relative z-10"
        >
          {/* Refined Trolley Graphic */}
          <div className="relative mx-auto w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
            <ShoppingBag className="w-12 h-12 text-[#D6A34A]" strokeWidth={1.5} />
          </div>

          {/* Requested Exact Headings for Empty Cart */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Your Cart is Waiting for Something Delicious!
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-normal">
              Discover your favourites and add a little happiness to your day.
            </p>
          </div>

          {/* Action Button: Explore Menu */}
          <div className="pt-2">
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] active:scale-95 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-[#F47B20]/25 cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Explore Menu</span>
            </Link>
          </div>
        </motion.div>
      </CinematicSpotlight>
    );
  }

  const handleContinueExploring = () => {
    if (restaurant?.id || restaurant?._id) {
      navigate(`/restaurants/${restaurant.id || restaurant._id}`);
    } else {
      navigate('/restaurants');
    }
  };

  return (
    <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 sm:pt-28 pb-24 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#F47B20]/5 rounded-full blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        
        {/* =====================================================================
            PAGE HEADER: Requested Exact Headings for Non-empty Cart
            ===================================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Your Cart, Your Cravings
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 font-normal">
              Every craving you've chosen, gathered in one place.
            </p>
          </div>

          {/* Top Actions: Clear Cart */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 rounded-xl transition cursor-pointer"
              title="Clear all items from your selection"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Cart</span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            TWO-COLUMN DESKTOP LAYOUT
            LEFT: Cart Items Cards (3D Tilt & Consistent Dimensions)
            RIGHT: Bill Summary & Checkout Action
            ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* LEFT COLUMN: Cart Items Cards (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-medium px-1">
              <span>Items in your order ({totalItemCount})</span>
              <span>Quantity & Subtotal</span>
            </div>

            <div className="space-y-3.5">
              <AnimatePresence>
                {cartItems.map((item) => {
                  const targetItemId = item.itemId || item.id || item._id;
                  return (
                    <motion.div
                      key={targetItemId || item.name}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="p-4 sm:p-5 rounded-2xl bg-[#141417]/95 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all duration-300 shadow-xl shadow-black/60 relative overflow-hidden group">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          
                          {/* Left: Food Image + Details */}
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                            {/* Food Image */}
                            <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-black border border-white/10">
                              <img
                                src={
                                  item.imageUrl ||
                                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'
                                }
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              {/* Veg / Non-Veg Indicator */}
                              <div
                                className={`absolute top-1.5 left-1.5 w-3.5 h-3.5 rounded-xs border flex items-center justify-center bg-black/80 backdrop-blur-xs ${
                                  item.isVeg ? 'border-emerald-500' : 'border-rose-500'
                                }`}
                              >
                                <div
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                                  }`}
                                />
                              </div>
                            </div>

                            {/* Details */}
                            <div className="min-w-0 space-y-1">
                              <h3 className="text-base font-semibold text-white tracking-tight truncate group-hover:text-[#F47B20] transition-colors">
                                {item.name}
                              </h3>

                              <p className="text-xs text-zinc-400 font-normal">
                                {item.restaurantName || restaurant?.name}
                              </p>

                              {/* Special Cooking Note */}
                              {item.specialInstructions ? (
                                <div className="flex items-center gap-1.5 text-xs text-[#D6A34A] pt-0.5">
                                  <MessageSquare className="w-3 h-3 text-[#D6A34A] flex-shrink-0" />
                                  <span className="italic truncate max-w-xs">
                                    Note: {item.specialInstructions}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => startEditInstruction(item)}
                                    className="text-[11px] underline ml-1 hover:text-white cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startEditInstruction(item)}
                                  className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-white transition pt-0.5 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add instructions</span>
                                </button>
                              )}

                              {/* Cooking Note Input */}
                              {editingInstructionId === targetItemId && (
                                <div className="pt-2 flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={instructionText}
                                    onChange={(e) => setInstructionText(e.target.value)}
                                    placeholder="e.g. Less spicy, extra chutney..."
                                    className="px-3 py-1 bg-black/60 border border-white/20 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveInstruction(targetItemId)}
                                    className="px-3 py-1 bg-[#F47B20] text-white text-xs font-bold rounded-xl hover:bg-[#ea580c] cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingInstructionId(null)}
                                    className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right: Unit Price, Quantity Controls, Item Total & Remove */}
                          <div className="flex items-center justify-between sm:justify-end gap-3.5 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10 flex-shrink-0">
                            
                            {/* Quantity Controls */}
                            <div className="relative z-20 inline-flex items-center gap-2 px-2.5 py-1.5 bg-black/70 border border-white/15 rounded-xl shadow-sm">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateQuantity(targetItemId, item.quantity - 1);
                                }}
                                className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/10 transition active:scale-90 cursor-pointer pointer-events-auto"
                                title="Decrease quantity"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <motion.span
                                key={item.quantity}
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className="w-5 text-center tabular-nums font-bold text-xs text-white select-none"
                              >
                                {item.quantity}
                              </motion.span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateQuantity(targetItemId, item.quantity + 1);
                                }}
                                className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/10 transition active:scale-90 cursor-pointer pointer-events-auto"
                                title="Increase quantity"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Item Total */}
                            <div className="text-right min-w-[65px]">
                              <span className="block text-sm tabular-nums font-bold text-[#D6A34A]">
                                ₹{item.price * item.quantity}
                              </span>
                              <span className="block text-[10px] text-zinc-500 tabular-nums font-normal">
                                ₹{item.price} each
                              </span>
                            </div>

                            {/* Remove Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFromCart(targetItemId);
                              }}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                              title="Remove item"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT COLUMN: Bill Summary & Checkout Action (lg:col-span-4) */}
          <div className="lg:col-span-4 sticky top-28 space-y-4">
            <div className="bg-[#141417]/95 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-white/10 shadow-xl shadow-black/60 relative space-y-4">
              
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#F47B20]" />
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Bill Summary
                  </h3>
                </div>
                <span className="text-xs font-medium text-zinc-400 tabular-nums">
                  {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              {/* Line Item Breakdown */}
              <div className="space-y-2.5 text-xs text-zinc-300 font-normal">
                <div className="flex items-center justify-between">
                  <span>Item Subtotal</span>
                  <motion.span
                    key={itemTotal}
                    initial={{ opacity: 0.6 }}
                    animate={{ opacity: 1 }}
                    className="text-white font-semibold tabular-nums"
                  >
                    ₹{itemTotal}
                  </motion.span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Bike className="w-3.5 h-3.5 text-[#F47B20]" />
                    Delivery Charges
                  </span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-400 font-bold uppercase text-[11px] tracking-wide">
                      FREE
                    </span>
                  ) : (
                    <span className="text-white tabular-nums font-semibold">₹{deliveryFee}</span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span>GST & Restaurant Taxes (5%)</span>
                  <span className="text-white tabular-nums font-semibold">₹{tax}</span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400 font-semibold">
                    <span>Discounts Applied</span>
                    <span className="tabular-nums">-₹{discount}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-base font-bold text-white">
                  <span>Total Payable</span>
                  <motion.span
                    key={finalAmount}
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    className="text-[#D6A34A] tabular-nums font-bold text-lg"
                  >
                    ₹{finalAmount}
                  </motion.span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-1 relative z-20">
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-[#F47B20]/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleContinueExploring}
                  className="w-full py-2.5 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 active:scale-98 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Continue Exploring Menu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clear Cart Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#161619] border border-white/15 rounded-2xl p-6 max-w-sm w-full space-y-4 text-white shadow-2xl">
            <h4 className="text-base font-bold">Clear All Items?</h4>
            <p className="text-xs text-zinc-400">
              Are you sure you want to remove all items from your cart? This cannot be undone.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setShowClearConfirm(false);
                }}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Restaurant Conflict Modal */}
      <RestaurantConflictModal />
    </CinematicSpotlight>
  );
};

export default CartPage;
