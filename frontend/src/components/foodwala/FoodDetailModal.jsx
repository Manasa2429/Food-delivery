import React, { useState } from 'react';
import { X, Plus, Minus, Star, Sparkles, Check, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function FoodDetailModal({ item, isOpen, onClose }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState([]);
  const [added, setAdded] = useState(false);

  if (!isOpen || !item) return null;

  // Toggle customization options
  const handleToggleCustomization = (opt) => {
    setSelectedCustomizations((prev) => {
      const exists = prev.some((c) => c.name === opt.name);
      if (exists) {
        return prev.filter((c) => c.name !== opt.name);
      } else {
        return [...prev, opt];
      }
    });
  };

  // Calculate total price based on customizations and quantity
  const customizationTotal = selectedCustomizations.reduce(
    (sum, c) => sum + (c.additionalPrice || 0),
    0
  );
  const unitPrice = (item.price || 0) + customizationTotal;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = (e) => {
    const restaurantObj = {
      id: item.restaurantId || 'foodwala-kitchen',
      name: item.restaurantName || 'FoodWala Kitchen'
    };

    const cartItemPayload = {
      id: item.id,
      name: item.name,
      price: unitPrice,
      imageUrl: item.imageUrl,
      isVeg: item.isVeg,
      restaurantId: restaurantObj.id,
      restaurantName: restaurantObj.name,
      customizations: selectedCustomizations
    };

    const instructions = selectedCustomizations.length > 0
      ? `Options: ${selectedCustomizations.map((c) => c.name).join(', ')}`
      : '';

    // Add specified quantity with flying animation trigger
    for (let i = 0; i < quantity; i++) {
      addToCart(restaurantObj, cartItemPayload, instructions, e?.currentTarget);
    }

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      {/* Dark Glassmorphic Backdrop */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-xl transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-2xl bg-[#151515] rounded-3xl sm:rounded-[32px] overflow-hidden border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] text-white z-10 my-8 animate-in zoom-in-95 duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Close dialog"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white flex items-center justify-center backdrop-blur-md transition-all hover:scale-105 active:scale-95"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Large Food Photography Showcase */}
        <div className="relative w-full h-64 sm:h-80 overflow-hidden bg-black">
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-transparent to-black/30 pointer-events-none" />

          {/* Veg / Non-Veg Indicator Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5 border shadow-lg ${
                item.isVeg
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/80 border-rose-500/40 text-rose-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  item.isVeg ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
              {item.isVeg ? 'Pure Vegetarian' : 'Non-Vegetarian'}
            </span>
          </div>

          {/* Rating Badge */}
          <div className="absolute bottom-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-amber-300 text-xs font-bold shadow-md">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{item.rating != null && item.rating > 0 ? Number(item.rating).toFixed(1) : 'New'}</span>
            <span className="text-zinc-400 text-[10px]">
              {item.reviewCount > 0 ? `• ${item.reviewCount} ratings` : '• Verified Customer Favorite'}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Provenance & Title */}
          <div>
            <div className="flex items-center gap-2 text-xs text-[#D6A34A] tracking-widest uppercase mb-1.5 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Prepared by {item.restaurantName || 'FoodWala Master Kitchen'}</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              {item.name}
            </h3>
            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed mt-2.5 font-normal">
              {item.description ||
                'Slow-cooked culinary delicacy prepared with hand-selected ingredients, traditional techniques, and delivered piping hot.'}
            </p>
          </div>

          {/* Customization Options (if available) */}
          {item.customizations && item.customizations.length > 0 && (
            <div className="pt-2 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Recommended Add-ons & Customizations
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">Optional</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.customizations.map((opt) => {
                  const isSelected = selectedCustomizations.some((c) => c.name === opt.name);
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={() => handleToggleCustomization(opt)}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-[#D6A34A]/15 border-[#D6A34A] text-white shadow-sm'
                          : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-4 h-4 rounded-md flex items-center justify-center border text-[10px] ${
                            isSelected
                              ? 'bg-[#D6A34A] border-[#D6A34A] text-black font-bold'
                              : 'border-zinc-500'
                          }`}
                        >
                          {isSelected && '✓'}
                        </div>
                        <span className="text-xs font-semibold">{opt.name}</span>
                      </div>
                      <span className="text-xs text-[#D6A34A] font-bold tabular-nums">
                        +₹{opt.additionalPrice}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pricing, Quantity Stepper & Add to Cart */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Quantity Stepper */}
            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-1.5 w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-xs text-zinc-400 uppercase tracking-wider px-3 font-semibold">
                Qty
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center transition"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center font-bold text-base text-white tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center transition"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Total Price & Add to Cart Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={added}
              className={`w-full sm:flex-1 py-4 px-6 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 shadow-xl ${
                added
                  ? 'bg-emerald-500 text-white scale-95 shadow-emerald-500/25'
                  : 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-95 text-white shadow-[#D6A34A]/25'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-5 h-5 animate-in zoom-in" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add {quantity} to Cart</span>
                  <span className="mx-1">•</span>
                  <span className="text-base font-bold tabular-nums">₹{totalPrice}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
