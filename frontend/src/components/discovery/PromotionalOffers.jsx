import React, { useState } from 'react';
import { Tag, Sparkles, Percent, Clock, Gift, Copy, Check } from 'lucide-react';

const OFFERS = [
  {
    id: 'first-order',
    code: 'WELCOME50',
    title: 'Flat 50% OFF',
    subtitle: 'Up to ₹100 on your first culinary feast',
    badge: 'NEW DINER EXCLUSIVE',
    bgGradient: 'from-[#F36B38] to-[#ea580c]',
    validTill: 'Valid all week'
  },
  {
    id: 'heritage',
    code: 'HERITAGE20',
    title: '20% Extra OFF',
    subtitle: 'On iconic Bengaluru legends (CTR, Vidyarthi Bhavan, Brik Oven)',
    badge: 'BENGALURU SPECIAL',
    bgGradient: 'from-[#17191C] to-[#2D3139]',
    validTill: 'Min. order ₹349'
  },
  {
    id: 'free-del',
    code: 'FREEDEL',
    title: 'Free Express Delivery',
    subtitle: 'Zero delivery fee on all orders above ₹199',
    badge: 'LIMITED TIME DEAL',
    bgGradient: 'from-[#D97706] to-[#B45309]',
    validTill: 'Within 5 km radius'
  },
  {
    id: 'weekend',
    code: 'WEEKENDTREAT',
    title: 'Free Filter Coffee',
    subtitle: 'Complimentary artisan roast with weekend breakfast combos',
    badge: 'WEEKEND DELIGHT',
    bgGradient: 'from-[#0F766E] to-[#115E59]',
    validTill: 'Sat & Sun morning'
  }
];

export default function PromotionalOffers() {
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section className="py-10 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-[#F36B38] flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5" /> Best Value Deals
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#17191C]">
              Exclusive Offers & Promo Discounts
            </h3>
          </div>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {OFFERS.map((offer) => {
            const isCopied = copiedCode === offer.code;
            return (
              <div
                key={offer.id}
                className={`relative rounded-3xl p-5 text-white bg-gradient-to-br ${offer.bgGradient} shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col justify-between`}
              >
                {/* Decorative Background Circles */}
                <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />

                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[9px] font-black uppercase tracking-widest text-[#E7B96B] mb-3">
                    {offer.badge}
                  </span>

                  <h4 className="text-2xl font-black tracking-tight leading-tight">
                    {offer.title}
                  </h4>
                  <p className="text-xs text-white/80 mt-1 leading-snug">
                    {offer.subtitle}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/15 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-white/60 uppercase font-semibold block">
                      Coupon Code
                    </span>
                    <span className="text-xs font-bold tracking-wider text-[#E7B96B]">
                      {offer.code}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyCode(offer.code)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-bold transition active:scale-95"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span className="text-emerald-300">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
