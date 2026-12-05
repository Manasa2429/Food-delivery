import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { Check, Sparkles, Trash2, X } from 'lucide-react';

export default function CartToast() {
  const { cartToast, dismissCartToast, removalFeedback, dismissRemovalFeedback } = useCart();

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] pointer-events-none flex flex-col items-center gap-2 max-w-sm sm:max-w-md w-full px-4">
      {/* 1. Add-to-Cart Toast */}
      <AnimatePresence>
        {cartToast && (
          <motion.div
            key={cartToast.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-auto w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#141417]/95 backdrop-blur-xl border border-[#D6A34A]/40 shadow-[0_15px_35px_rgba(0,0,0,0.85),0_0_20px_rgba(214,163,74,0.15)] text-white"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#F47B20] to-[#D6A34A] text-white flex items-center justify-center flex-shrink-0 shadow-md">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white tracking-wide">
                  Delicious choice! Added to your cart.
                </p>
                {cartToast.dish && (
                  <p className="text-[11px] text-[#D6A34A] font-medium truncate max-w-[220px]">
                    {cartToast.dish.name}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={dismissCartToast}
              className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition flex-shrink-0"
              aria-label="Dismiss toast"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Removal Confirmation Feedback */}
      <AnimatePresence>
        {removalFeedback && (
          <motion.div
            key={removalFeedback.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="pointer-events-auto w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#1A1111]/95 backdrop-blur-xl border border-rose-500/30 shadow-xl shadow-black/80 text-white"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs text-zinc-300 font-sans truncate">
                <span className="font-semibold text-white">{removalFeedback.name}</span> removed from cart
              </p>
            </div>

            <button
              type="button"
              onClick={dismissRemovalFeedback}
              className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition flex-shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
