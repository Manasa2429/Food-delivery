import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  Tag,
  Percent,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Save,
  ShoppingBag,
  Clock,
  Info
} from 'lucide-react';

export default function PartnerPromotionsTab({ restaurant, restaurantId, onRestaurantUpdated }) {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [promoData, setPromoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [specialOffers, setSpecialOffers] = useState(restaurant?.specialOffers || '');
  const [savingOffers, setSavingOffers] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (!activeRestaurantId) return;
    fetchPromotions();
  }, [activeRestaurantId]);

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/partner/restaurants/${activeRestaurantId}/promotions`);
      if (res.data) {
        setPromoData(res.data);
        if (res.data.restaurantSpecialOffers) {
          setSpecialOffers(res.data.restaurantSpecialOffers);
        }
      }
    } catch (err) {
      console.error('Failed to load promotions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOffers = async (e) => {
    e.preventDefault();
    setSavingOffers(true);
    setStatusMsg(null);

    try {
      const res = await api.put(`/partner/restaurants/${activeRestaurantId}/promotions`, {
        specialOffers: specialOffers.trim()
      });
      setStatusMsg({ type: 'success', text: 'Restaurant special offer updated successfully!' });
      if (onRestaurantUpdated && res.data) {
        onRestaurantUpdated({ ...restaurant, specialOffers: specialOffers.trim() });
      }
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      console.error('Failed to update offers:', err);
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not update promotional offer. Please try again.'
      });
    } finally {
      setSavingOffers(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#F47B20]" />
            <span>Promotions & Offers</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            View platform discounts and manage your restaurant's promotional offer message
          </p>
        </div>

        <span className="self-start sm:self-auto px-3 py-1 rounded-full text-[11px] font-bold bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30">
          Store Promotion Active
        </span>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Promotion Performance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Orders with Promo Discount</span>
          <p className="text-2xl font-bold text-white tabular-nums">
            {promoData?.ordersWithDiscountCount ?? 0}
          </p>
          <span className="text-[11px] text-zinc-400 block">Orders redeemed with promo codes</span>
        </div>

        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Total Discount Savings</span>
          <p className="text-2xl font-bold text-emerald-400 tabular-nums">
            ₹{promoData?.totalDiscountGiven?.toFixed(2) || '0.00'}
          </p>
          <span className="text-[11px] text-zinc-400 block">Saved by diners on your food</span>
        </div>

        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Platform Fee Protection</span>
          <p className="text-2xl font-bold text-[#D6A34A] tabular-nums">100% Protected</p>
          <span className="text-[11px] text-zinc-400 block">Platform discounts do not hurt your net pay</span>
        </div>
      </div>

      {/* Restaurant Specific Promotional Offer Card */}
      <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-[#D6A34A] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">
              Restaurant Store Offer Banner
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              This message appears highlighted on your restaurant profile for browsing diners.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveOffers} className="space-y-3 text-xs">
          <div>
            <label className="block text-zinc-300 font-semibold mb-1.5">
              Special Offer Description *
            </label>
            <input
              type="text"
              required
              value={specialOffers}
              onChange={(e) => setSpecialOffers(e.target.value)}
              placeholder="e.g. Complimentary beverage on all combo orders above ₹399"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
            <p className="text-[11px] text-zinc-500 mt-1">
              Sample ideas: "Free dessert on family meals", "10% off on all South Indian thalis"
            </p>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={savingOffers}
              className="px-5 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white text-xs font-bold rounded-xl shadow-md shadow-[#F47B20]/25 transition cursor-pointer flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingOffers ? 'Saving Offer...' : 'Save Store Offer'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Active Platform Promotional Campaigns */}
      <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
        <div>
          <h3 className="font-bold text-base text-white">
            Available Platform Promotional Campaigns
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Active platform-wide coupons currently eligible on your menu
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promoData?.platformOffers?.map((offer, idx) => (
            <div key={idx} className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-2.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase px-2.5 py-1 rounded-lg bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 font-mono">
                    {offer.code}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    {offer.status}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-white mt-2">{offer.title}</h4>
                <p className="text-xs text-zinc-400 mt-0.5">{offer.description}</p>
              </div>

              <div className="pt-3 border-t border-white/5 text-[11px] text-zinc-400 flex items-center justify-between">
                <span>Minimum Order:</span>
                <strong className="text-white">₹{offer.minOrder}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-zinc-400 text-xs flex items-center gap-2">
          <Info className="w-4 h-4 text-zinc-400 shrink-0" />
          <span>
            Platform coupons are funded by FoodWala campaigns. You receive your full food price minus the standard 10% platform service fee upon weekly bank payout.
          </span>
        </div>
      </div>
    </div>
  );
}
