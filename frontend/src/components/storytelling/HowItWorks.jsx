import React from 'react';
import { Search, Flame, Bike, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Select Your Cravings',
    description: 'Explore curated menus from top Bengaluru eateries, customize add-ons, and place your order in seconds.'
  },
  {
    step: '02',
    icon: Flame,
    title: 'Cooked Live by Chefs',
    description: 'Watch your meal freshly prepared at commercial kitchen stations using authentic spices and premium ingredients.'
  },
  {
    step: '03',
    icon: Bike,
    title: 'Express Doorstep Delivery',
    description: 'Track your delivery partner live on the map as piping hot meals arrive sanitized and ready to feast.'
  }
];

export default function HowItWorks() {
  return (
    <section className="py-16 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-black uppercase tracking-widest text-[#F36B38]">
            Simple & Seamless Flow
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#17191C] tracking-tight mt-1">
            How FoodieGo Works
          </h2>
          <p className="text-xs sm:text-sm text-[#77716B] mt-2">
            From chef inspiration to table presentation in three seamless steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-8 border border-amber-100 shadow-sm hover:shadow-xl transition-all duration-300 relative group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#F36B38]/10 text-[#F36B38] flex items-center justify-center font-black group-hover:scale-110 transition-transform">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-4xl font-bold text-amber-200/70 tabular-nums">
                      {item.step}
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-[#17191C] mb-2">{item.title}</h4>
                  <p className="text-xs text-[#77716B] leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
