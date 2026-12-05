import React from 'react';
import { Zap, ShieldCheck, Award, HeartHandshake } from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Lightning Express Delivery',
    description: 'Hot, fresh food dispatched straight from active kitchen stations and delivered to your doorstep in under 30 minutes.',
    color: '#F36B38'
  },
  {
    icon: Award,
    title: 'Iconic Heritage Eateries',
    description: 'Handpicked authentic culinary institutions, award-winning chef kitchens, and legendary heritage bistros.',
    color: '#E7B96B'
  },
  {
    icon: ShieldCheck,
    title: '100% Hygiene Verified',
    description: 'Every kitchen complies strictly with FSSAI regulations, transparent temperature checks, and sanitized packaging.',
    color: '#10B981'
  },
  {
    icon: HeartHandshake,
    title: 'Live Order Tracking',
    description: 'Real-time GPS delivery partner monitoring on interactive map with instant kitchen progress updates.',
    color: '#6366F1'
  }
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 bg-white border-y border-amber-100/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-black uppercase tracking-widest text-[#F36B38]">
            The FoodieGo Difference
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#17191C] tracking-tight mt-1">
            Why Bengaluru Diners Choose Us
          </h2>
          <p className="text-xs sm:text-sm text-[#77716B] mt-2">
            Re-engineering the food delivery experience from the kitchen flame to your dining table
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-[#FFF7ED] border border-amber-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-sm"
                  style={{ backgroundColor: `${item.color}15`, color: item.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h4 className="text-base font-black text-[#17191C]">{item.title}</h4>
                <p className="text-xs text-[#77716B] mt-2 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
