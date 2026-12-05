import React, { useState } from 'react';
import { Leaf, Drumstick, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';
import { FALLBACK_RESTAURANTS } from '../../data/bengaluruRestaurants';

const VEG_CATEGORIES = [
  {
    id: 'south-indian',
    name: 'South Indian',
    count: '28+ Dishes',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=400&q=80',
    tag: 'Crisp Dosas & Idlis'
  },
  {
    id: 'north-indian',
    name: 'North Indian',
    count: '34+ Dishes',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400&q=80',
    tag: 'Paneer & Naan'
  },
  {
    id: 'thali',
    name: 'Royal Thali',
    count: '16+ Dishes',
    image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=400&q=80',
    tag: 'Traditional Meals'
  },
  {
    id: 'snacks',
    name: 'Chaat & Snacks',
    count: '42+ Dishes',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80',
    tag: 'Samosas & Vadas'
  },
  {
    id: 'desserts',
    name: 'Desserts & Sweets',
    count: '24+ Dishes',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80',
    tag: 'Gulab Jamun & Halwa'
  },
  {
    id: 'beverages',
    name: 'Beverages',
    count: '19+ Drinks',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',
    tag: 'Filter Coffee & Lassi'
  }
];

const NON_VEG_CATEGORIES = [
  {
    id: 'biryani',
    name: 'Biryani Special',
    count: '38+ Varieties',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80',
    tag: 'Dum & Ambur Biryani'
  },
  {
    id: 'chicken',
    name: 'Chicken Dishes',
    count: '52+ Varieties',
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=400&q=80',
    tag: 'Andhra 65 & Kebabs'
  },
  {
    id: 'seafood',
    name: 'Coastal Seafood',
    count: '22+ Varieties',
    image: 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?auto=format&fit=crop&w=400&q=80',
    tag: 'Mangalore Fish Fry'
  },
  {
    id: 'mutton',
    name: 'Royal Mutton',
    count: '18+ Varieties',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80',
    tag: 'Sukka & Rogan Josh'
  },
  {
    id: 'rolls',
    name: 'Rolls & Wraps',
    count: '26+ Varieties',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=400&q=80',
    tag: 'Kolkata Kathi Rolls'
  }
];

export default function CircularCategories({ selectedCategory, onSelectCategory }) {
  const [activeTab, setActiveTab] = useState('veg'); // 'veg' | 'non-veg'

  const rawCategories = activeTab === 'veg' ? VEG_CATEGORIES : NON_VEG_CATEGORIES;
  const categories = rawCategories;

  return (
    <section className="py-12 bg-[#FFF7ED] transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F36B38]/10 text-[#F36B38] text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#F36B38]" />
              <span className="font-semibold tracking-widest uppercase text-[10px]">Culinary Discovery</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#17191C] tracking-tight">
              What Are You Craving Today?
            </h2>
            <p className="text-sm text-[#77716B] mt-1.5 font-normal max-w-xl">
              Explore authentic culinary specialities, freshly handcrafted by Bengaluru's most celebrated master kitchens.
            </p>
          </div>

          {/* Veg / Non-Veg Switcher Tabs */}
          <div className="inline-flex p-1.5 bg-white rounded-2xl shadow-sm border border-amber-100 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('veg')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${
                activeTab === 'veg'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'text-[#77716B] hover:text-[#17191C]'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              <span>Vegetarian</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('non-veg')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${
                activeTab === 'non-veg'
                  ? 'bg-[#F36B38] text-white shadow-md shadow-[#F36B38]/25'
                  : 'text-[#77716B] hover:text-[#17191C]'
              }`}
            >
              <Drumstick className="w-3.5 h-3.5" />
              <span>Non-Vegetarian</span>
            </button>
          </div>
        </div>

        {/* Circular Categories Carousel */}
        <div className="relative">
          <div className="flex gap-5 sm:gap-7 overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? null : cat.name)}
                  className="flex flex-col items-center flex-shrink-0 group focus:outline-none"
                >
                  {/* 3D Circular Food Card with Subtle Tilt Shadow */}
                  <div
                    className={`relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 transition-all duration-500 transform group-hover:scale-105 group-hover:-translate-y-1.5 ${
                      isSelected
                        ? 'ring-4 ring-[#F36B38] shadow-xl shadow-[#F36B38]/30 scale-105'
                        : 'shadow-md hover:shadow-xl'
                    }`}
                  >
                    {/* Outer Glowing Border Ring */}
                    <div className="w-full h-full rounded-full overflow-hidden border-2 border-white bg-white">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                    </div>

                    {/* Active Check Indicator */}
                    {isSelected && (
                      <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#F36B38] text-white flex items-center justify-center text-xs font-black shadow-md">
                        ✓
                      </span>
                    )}
                  </div>

                  {/* Category Name & Tag */}
                  <h4
                    className={`mt-3 text-xs sm:text-sm font-black transition text-center ${
                      isSelected ? 'text-[#F36B38]' : 'text-[#17191C] group-hover:text-[#F36B38]'
                    }`}
                  >
                    {cat.name}
                  </h4>
                  <span className="text-[10px] text-[#77716B] font-bold">
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
