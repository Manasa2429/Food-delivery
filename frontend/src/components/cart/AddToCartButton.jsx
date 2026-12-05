import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ShoppingBag, Plus, Minus } from 'lucide-react';

export default function AddToCartButton({
  dish,
  restaurant,
  specialInstructions = '',
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
  imageRef = null
}) {
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const { user } = useAuth();
  const [isClicking, setIsClicking] = useState(false);

  // Add to cart is exclusively available for customers
  const isPartnerOrAdmin = user && (
    user.role === 'ROLE_RESTAURANT' ||
    user.role === 'ROLE_DELIVERY' ||
    user.role === 'ROLE_ADMIN' ||
    user.role === 'RESTAURANT' ||
    user.role === 'DELIVERY' ||
    user.role === 'ADMIN'
  );

  if (isPartnerOrAdmin) return null;
  if (!dish) return null;

  const isStoreClosed = restaurant && (restaurant.open === false || restaurant.isOpen === false);
  if (isStoreClosed) {
    return (
      <span className="inline-flex items-center px-3 py-1.5 bg-[#18181f] text-zinc-400 border border-zinc-700/40 rounded-xl text-[10px] font-bold uppercase tracking-wider shadow whitespace-nowrap cursor-not-allowed select-none">
        Store Closed
      </span>
    );
  }

  const isSoldOut = dish.isAvailable === false || dish.available === false;
  if (isSoldOut) {
    return (
      <span className="inline-flex items-center px-3 py-1.5 bg-[#18181f] text-rose-400 border border-rose-500/40 rounded-xl text-[10px] font-bold uppercase tracking-wider shadow whitespace-nowrap cursor-not-allowed select-none">
        Sold Out
      </span>
    );
  }

  const dishId = String(dish.id || dish.itemId);
  const quantity = getItemQuantity(dishId);

  const handleInitialAdd = (e) => {
    e.stopPropagation();
    e.preventDefault();

    // Prevent rapid double clicking
    if (isClicking) return;
    setIsClicking(true);
    setTimeout(() => setIsClicking(false), 500);

    const triggerTarget = imageRef?.current || e.currentTarget;
    addToCart(restaurant, dish, specialInstructions, triggerTarget);
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const triggerTarget = imageRef?.current || e.currentTarget;
    addToCart(restaurant, dish, specialInstructions, triggerTarget);
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    e.preventDefault();
    updateQuantity(dishId, quantity - 1);
  };

  const sizeStyles = {
    sm: {
      btn: 'px-3 py-1.5 text-[11px] gap-1.5 rounded-xl',
      icon: 'w-3 h-3',
      counter: 'px-2 py-1 text-xs gap-2 rounded-xl'
    },
    md: {
      btn: 'px-4 py-2 sm:px-5 sm:py-2.5 text-xs gap-1.5 rounded-xl font-bold',
      icon: 'w-3.5 h-3.5',
      counter: 'px-2.5 py-1.5 text-xs gap-2.5 rounded-xl font-bold'
    },
    lg: {
      btn: 'px-6 py-3 text-sm gap-2 rounded-2xl font-bold',
      icon: 'w-4 h-4',
      counter: 'px-3 py-2 text-sm gap-3 rounded-2xl font-bold'
    }
  };

  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`relative inline-block ${className}`}>
      <AnimatePresence mode="wait">
        {quantity > 0 ? (
          // Quantity Controls: [ - ] qty [ + ]
          <motion.div
            key="counter"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`inline-flex items-center justify-between bg-[#161619] border border-[#F47B20] text-white shadow-lg shadow-[#F47B20]/20 ${currentSize.counter}`}
          >
            <button
              type="button"
              onClick={handleDecrement}
              className="p-1 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10 transition active:scale-90 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className={currentSize.icon} />
            </button>

            <motion.span
              key={quantity}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="min-w-[20px] text-center font-bold tabular-nums text-[#D6A34A]"
            >
              {quantity}
            </motion.span>

            <button
              type="button"
              onClick={handleIncrement}
              className="p-1 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10 transition active:scale-90 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className={currentSize.icon} />
            </button>
          </motion.div>
        ) : (
          // Initial Orange Add to Cart Button
          <motion.button
            key="add-btn"
            type="button"
            onClick={handleInitialAdd}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: isClicking ? 0.94 : 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.15 }}
            className={`flex items-center justify-center bg-gradient-to-r from-[#F47B20] via-[#ea580c] to-[#D6A34A] hover:brightness-110 text-white font-bold tracking-wide shadow-lg shadow-[#F47B20]/25 transition-all cursor-pointer ${currentSize.btn}`}
            title={`Add ${dish.name} to cart`}
          >
            <ShoppingBag className={`${currentSize.icon} flex-shrink-0`} />
            <span>Add to Cart</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
