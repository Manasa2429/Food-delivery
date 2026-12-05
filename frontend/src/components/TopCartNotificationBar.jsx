import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, ArrowRight, Check, X } from 'lucide-react';

export default function TopCartNotificationBar() {
  const { topCartNotification, totalItemCount, finalAmount, dismissTopCartNotification } = useCart();
  const { user } = useAuth();

  const isPartnerOrAdminUser = Boolean(
    user &&
    (user.role === 'ROLE_ADMIN' ||
      user.role === 'ADMIN' ||
      user.role === 'ROLE_RESTAURANT' ||
      user.role === 'ROLE_DELIVERY')
  );

  if (isPartnerOrAdminUser) return null;

  const isVisible = Boolean(topCartNotification);

  return (
    <aside
      aria-label="Cart Notification"
      aria-live="polite"
      className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-300 ease-out transform ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-[#121212]/95 backdrop-blur-xl border-b border-[#D6A34A]/50 shadow-2xl shadow-black/80 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Added item feedback */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center flex-shrink-0 shadow-md">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-bold text-white flex-shrink-0">Added to Cart:</span>
              <span className="text-[#D6A34A] font-semibold truncate max-w-[140px] sm:max-w-xs">
                {topCartNotification?.name}
              </span>
              <span className="text-zinc-500">•</span>
              <span className="text-zinc-200 font-bold flex-shrink-0">
                ₹{topCartNotification?.price}
              </span>
            </div>
          </div>

          {/* Right: Cart Summary & Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-300 font-medium">
              <ShoppingBag className="w-3.5 h-3.5 text-[#F47B20]" />
              <span>
                {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
              </span>
              <span className="text-zinc-500">•</span>
              <span className="font-bold text-white">₹{finalAmount}</span>
            </div>

            <Link
              to="/cart"
              onClick={dismissTopCartNotification}
              className="flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold hover:brightness-110 active:scale-95 transition shadow-lg shadow-[#F47B20]/25"
            >
              <span>View Cart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={dismissTopCartNotification}
              className="p-1 rounded-lg text-zinc-400 hover:text-white transition"
              title="Dismiss notification"
              aria-label="Dismiss cart notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
