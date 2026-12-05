import React from 'react';
import { Star, Quote, CheckCircle2 } from 'lucide-react';

const REVIEWS = [
  {
    name: 'Pooja Hegde',
    location: 'Indiranagar, Bengaluru',
    rating: 5,
    comment: 'The 3D live kitchen experience is like nothing I have seen before! The Dosa arrived piping hot, butter dripping, just as crispy as dining at CTR in person.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    dish: 'Benne Masala Dosa'
  },
  {
    name: 'Vikramaditya Roy',
    location: 'Koramangala, Bengaluru',
    rating: 5,
    comment: 'Meghana Foods biryani delivered in 22 minutes flat! The live status tracking is hyper accurate and the packaging keeps all flavors locked in.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    dish: 'Special Chicken Biryani'
  },
  {
    name: 'Ananya Sharma',
    location: 'Whitefield, Bengaluru',
    rating: 5,
    comment: 'Finding vegetarian heritage specialties in Bengaluru has never been easier. The circular category filtering and promo discounts make this my daily lunch app.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    dish: 'Button Ghee Idlis'
  }
];

export default function CustomerTestimonials() {
  return (
    <section className="py-16 bg-white border-b border-amber-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-black uppercase tracking-widest text-[#F36B38]">
            Verified Foodie Stories
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#17191C] tracking-tight mt-1">
            Loved by 100,000+ Bengaluru Food Lovers
          </h2>
          <p className="text-xs sm:text-sm text-[#77716B] mt-2">
            Read authentic reviews from satisfied diners across Bengaluru's tech and cultural hubs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((rev, idx) => (
            <div
              key={idx}
              className="bg-[#FFF7ED] rounded-3xl p-6 border border-amber-100/80 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#E7B96B] text-[#E7B96B]" />
                  ))}
                </div>

                <Quote className="w-8 h-8 text-amber-200 mb-2" />
                <p className="text-xs text-[#17191C] leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-amber-200/50 flex items-center gap-3">
                <img
                  src={rev.avatar}
                  alt={rev.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs"
                />
                <div>
                  <h4 className="text-xs font-black text-[#17191C] flex items-center gap-1">
                    {rev.name}
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  </h4>
                  <p className="text-[10px] text-[#77716B]">{rev.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
