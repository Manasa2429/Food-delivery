import React from 'react';
import { useCart } from '../context/CartContext';
import { AlertTriangle, Trash2, ArrowRight } from 'lucide-react';

const RestaurantConflictModal = () => {
  const { conflictModalOpen, restaurant, pendingItemData, resolveConflict } = useCart();

  if (!conflictModalOpen || !pendingItemData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-white/10 space-y-5 animate-scale-up backdrop-blur-md">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-black text-gray-900 dark:text-white">
            Replace Cart Items?
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            Your cart already contains delicious items from <span className="font-bold text-gray-900 dark:text-white">{restaurant?.name}</span>.
            FoodieGo can only order from one restaurant at a time.
          </p>
          <div className="p-3 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/50 dark:border-amber-900/40 rounded-xl text-xs text-amber-800 dark:text-amber-300">
            Would you like to discard items from <strong className="font-bold">{restaurant?.name}</strong> and start a new order from <strong className="font-bold">{pendingItemData.restaurant?.name}</strong>?
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => resolveConflict(false)}
            className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
          >
            No, Keep Cart
          </button>
          <button
            type="button"
            onClick={() => resolveConflict(true)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-brand-500 text-xs font-bold text-white hover:bg-brand-600 shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Yes, Clear & Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestaurantConflictModal;
