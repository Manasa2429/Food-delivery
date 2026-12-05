import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Store,
  Sparkles,
  Bike,
  Receipt,
  Utensils
} from 'lucide-react';

export default function MiniCartDrawer() {
  const navigate = useNavigate();
  const {
    isMiniCartOpen,
    closeMiniCart,
    cartItems,
    restaurant,
    totalItemCount,
    itemTotal,
    tax,
    deliveryFee,
    discount,
    finalAmount,
    updateQuantity,
    removeFromCart,
    recentlyAddedItem
  } = useCart();

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMiniCartOpen) {
        closeMiniCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMiniCartOpen, closeMiniCart]);

  // Prevent background scrolling while drawer is open on mobile
  useEffect(() => {
    if (isMiniCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMiniCartOpen]);

  const handleViewCart = () => {
    closeMiniCart();
    navigate('/cart');
  };

  const freeDeliveryThreshold = 500;
  const amountNeededForFreeDelivery = Math.max(0, freeDeliveryThreshold - itemTotal);

  return (
    <AnimatePresence>
      {isMiniCartOpen && (
        <div className="fixed inset-0 z-[80] overflow-hidden">
          {/* Dark Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeMiniCart}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm cursor-pointer"
            aria-hidden="true"
          />

          {/* Sliding Drawer Container */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
            <motion.aside
              aria-label="Shopping Cart Drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-screen max-w-md sm:max-w-lg bg-[#121214] border-l border-[#D6A34A]/25 text-white flex flex-col shadow-[0_0_80px_rgba(0,0,0,0.95)] relative overflow-hidden"
            >
              {/* Subtle top golden accent bar */}
              <div className="h-1 w-full bg-gradient-to-r from-[#F47B20] via-[#D6A34A] to-[#F47B20]" />

              {/* =====================================================================
                  DRAWER HEADER
                  ===================================================================== */}
              <div className="p-5 sm:p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-[#161619]/80 backdrop-blur-md">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Your Cart, Your Cravings
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums bg-[#F47B20]/20 text-[#F47B20] border border-[#F47B20]/30">
                      {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 font-normal">
                    Every craving you've chosen, gathered in one place.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeMiniCart}
                  className="p-2 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition shadow-sm cursor-pointer"
                  aria-label="Close cart drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Active Restaurant Banner */}
              {restaurant && cartItems.length > 0 && (
                <div className="px-5 py-2.5 bg-black/40 border-b border-white/5 flex items-center justify-between text-xs text-zinc-300">
                  <div className="flex items-center gap-2 truncate">
                    <Store className="w-3.5 h-3.5 text-[#F47B20] flex-shrink-0" />
                    <span className="font-semibold text-white truncate max-w-[200px]">
                      {restaurant.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium tabular-nums text-zinc-400 flex-shrink-0">
                    ~30 mins delivery
                  </span>
                </div>
              )}

              {/* Free Delivery Incentive Bar */}
              {cartItems.length > 0 && (
                <div className="px-5 py-2 bg-gradient-to-r from-[#F47B20]/10 to-transparent border-b border-white/5 flex items-center justify-between text-[11px] font-medium tabular-nums">
                  {amountNeededForFreeDelivery > 0 ? (
                    <span className="text-zinc-300">
                      Add <strong className="text-[#D6A34A]">₹{amountNeededForFreeDelivery}</strong> more for <strong className="text-emerald-400">FREE delivery</strong>
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      Free delivery unlocked on this order!
                    </span>
                  )}
                </div>
              )}

              {/* =====================================================================
                  DRAWER BODY: Scrollable Cart Items
                  ===================================================================== */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 divide-y divide-white/5">
                {cartItems.length === 0 ? (
                  // Empty State inside drawer
                  <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                    <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D6A34A] shadow-inner">
                      <ShoppingBag className="w-9 h-9" />
                    </div>
                    <div className="space-y-1.5 max-w-xs">
                      <h3 className="text-lg font-bold text-white">
                        Your Cart is Waiting for Something Delicious!
                      </h3>
                      <p className="text-xs text-zinc-400 font-normal leading-relaxed">
                        Discover your favourites and add a little happiness to your day.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        closeMiniCart();
                        navigate('/');
                      }}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-[#F47B20]/25 transition cursor-pointer"
                    >
                      Explore Menu
                    </button>
                  </div>
                ) : (
                  <>
                    {/* RECENTLY ADDED ITEM HIGHLIGHT (Section 5) */}
                    {recentlyAddedItem && (
                      <div className="pb-4">
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span className="px-2 py-0.5 rounded-md text-[9px] uppercase tracking-widest font-semibold bg-[#D6A34A]/20 text-[#D6A34A] border border-[#D6A34A]/30">
                            Recently Added
                          </span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#1C1C20] to-[#141417] border border-[#D6A34A]/40 shadow-lg shadow-black/60 flex items-start gap-3.5">
                          <img
                            src={
                              recentlyAddedItem.imageUrl ||
                              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'
                            }
                            alt={recentlyAddedItem.name}
                            className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-white/10"
                          />

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                                {recentlyAddedItem.name}
                              </h4>
                              <button
                                type="button"
                                onClick={() => removeFromCart(recentlyAddedItem.itemId)}
                                className="text-zinc-500 hover:text-rose-400 transition p-0.5"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <p className="text-[10px] text-zinc-400 font-medium">
                              {recentlyAddedItem.restaurantName || restaurant?.name}
                            </p>

                            {recentlyAddedItem.specialInstructions && (
                              <p className="text-[10px] text-[#D6A34A] italic line-clamp-1 font-normal">
                                Note: {recentlyAddedItem.specialInstructions}
                              </p>
                            )}

                            <div className="flex items-center justify-between pt-1">
                              <span className="text-xs sm:text-sm font-bold text-[#D6A34A] tabular-nums">
                                ₹{recentlyAddedItem.price * recentlyAddedItem.quantity}
                              </span>

                              {/* Quantity Controls */}
                              <div className="inline-flex items-center gap-2 px-2 py-1 bg-black/60 border border-white/10 rounded-xl">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      recentlyAddedItem.itemId,
                                      recentlyAddedItem.quantity - 1
                                    )
                                  }
                                  className="text-zinc-400 hover:text-white transition p-0.5"
                                  title="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-4 text-center font-bold text-xs text-white tabular-nums">
                                  {recentlyAddedItem.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      recentlyAddedItem.itemId,
                                      recentlyAddedItem.quantity + 1
                                    )
                                  }
                                  className="text-zinc-400 hover:text-white transition p-0.5"
                                  title="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ALL CART ITEMS LIST */}
                    <div className="pt-2 space-y-3">
                      <p className="text-[11px] uppercase tracking-widest text-zinc-400 font-semibold">
                        Items in Your Selection
                      </p>

                      <div className="space-y-2.5">
                        {cartItems.map((item) => (
                          <div
                            key={item.itemId}
                            className="p-3 rounded-2xl bg-[#17171A] border border-white/5 hover:border-white/10 transition flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={
                                  item.imageUrl ||
                                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80'
                                }
                                alt={item.name}
                                className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-white/10"
                              />
                              <div className="min-w-0">
                                <h5 className="text-xs font-semibold text-white truncate max-w-[150px] sm:max-w-[180px]">
                                  {item.name}
                                </h5>
                                <div className="flex items-center gap-2 mt-0.5 text-[11px] font-medium tabular-nums text-zinc-400">
                                  <span>₹{item.price} each</span>
                                  {item.isVeg && (
                                    <span className="text-[10px] text-emerald-400 font-medium">🌱 Veg</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 flex-shrink-0">
                              {/* Quantity Controls */}
                              <div className="inline-flex items-center gap-2 px-2 py-1 bg-black/50 border border-white/10 rounded-xl">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.itemId || item.id || item._id, item.quantity - 1)}
                                  className="text-zinc-400 hover:text-white transition p-0.5 cursor-pointer"
                                  title="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-4 text-center font-bold text-xs text-white tabular-nums select-none">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.itemId || item.id || item._id, item.quantity + 1)}
                                  className="text-zinc-400 hover:text-white transition p-0.5 cursor-pointer"
                                  title="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              {/* Price */}
                              <span className="text-xs font-bold text-[#D6A34A] w-14 text-right tabular-nums">
                                ₹{item.price * item.quantity}
                              </span>

                              {/* Remove */}
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.itemId || item.id || item._id)}
                                className="text-zinc-500 hover:text-rose-400 transition p-1 cursor-pointer"
                                title="Remove item"
                              >
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* =====================================================================
                  CART SUMMARY & DRAWER FOOTER (Section 5)
                  ===================================================================== */}
              {cartItems.length > 0 && (
                <div className="p-5 sm:p-6 bg-[#161619] border-t border-white/10 space-y-4 shadow-2xl">
                  {/* Bill Summary Breakdown */}
                  <div className="space-y-1.5 text-xs text-zinc-400 font-medium tabular-nums">
                    <div className="flex items-center justify-between">
                      <span>Item Subtotal ({totalItemCount} items)</span>
                      <span className="text-white font-semibold">₹{itemTotal}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Bike className="w-3 h-3 text-[#F47B20]" />
                        Delivery Fee
                      </span>
                      {deliveryFee === 0 ? (
                        <span className="text-emerald-400 font-bold uppercase text-[11px]">
                          FREE
                        </span>
                      ) : (
                        <span className="text-white">₹{deliveryFee}</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span>GST & Restaurant Taxes (5%)</span>
                      <span className="text-white">₹{tax}</span>
                    </div>

                    {discount > 0 && (
                      <div className="flex items-center justify-between text-emerald-400">
                        <span>Discounts Applied</span>
                        <span>-₹{discount}</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-sm sm:text-base font-bold text-white">
                      <span>Estimated Total</span>
                      <span className="text-[#D6A34A] font-bold tabular-nums">₹{finalAmount}</span>
                    </div>
                  </div>

                  {/* Two Action Buttons: Continue Shopping & View My Cart */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={closeMiniCart}
                      className="w-full py-3 px-3 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-semibold text-xs transition cursor-pointer text-center"
                    >
                      Continue Shopping
                    </button>

                    <button
                      type="button"
                      onClick={handleViewCart}
                      className="w-full py-3 px-3 rounded-2xl bg-gradient-to-r from-[#F47B20] via-[#ea580c] to-[#D6A34A] hover:brightness-110 active:scale-98 text-white font-bold text-xs transition shadow-lg shadow-[#F47B20]/25 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>View My Cart</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
