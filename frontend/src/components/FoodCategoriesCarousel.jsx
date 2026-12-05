import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const CATEGORIES = [
  {
    name: 'Biryani',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80',
    tag: 'Fiery & Fragrant',
  },
  {
    name: 'Dosa',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80',
    tag: 'Crispy Butter Ghee',
  },
  {
    name: 'Pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80',
    tag: 'Wood-fired Sourdough',
  },
  {
    name: 'Burgers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80',
    tag: 'Gourmet Smashed',
  },
  {
    name: 'South Indian',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80',
    tag: 'Heritage Tiffin',
  },
  {
    name: 'North Indian',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=300&q=80',
    tag: 'Rich Butter Gravies',
  },
  {
    name: 'Desserts',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=300&q=80',
    tag: 'Death by Chocolate',
  },
  {
    name: 'Chinese',
    image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=300&q=80',
    tag: 'Noodles & Momos',
  },
  {
    name: 'Kebabs',
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=300&q=80',
    tag: 'Charcoal Grilled',
  },
  {
    name: 'Coffee',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80',
    tag: 'Filter Kaapi & Shakes',
  },
  {
    name: 'Ice Cream',
    image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=300&q=80',
    tag: 'Chilled Scoops',
  },
  {
    name: 'Italian',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=300&q=80',
    tag: 'Pasta & Gelato',
  },
];

const FoodCategoriesCarousel = ({ selectedCuisine, onSelectCuisine }) => {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -320 : 320;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  return (
    <section className="space-y-4 py-2">
      {/* Header & Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>What's on your mind?</span>
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Explore handcrafted culinary collections from authentic Bengaluru kitchens
          </p>
        </div>

        {/* Left and Right navigation buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll left"
            className="w-9 h-9 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed shadow-xs flex items-center justify-center text-gray-700 dark:text-gray-200 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Scroll right"
            className="w-9 h-9 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed shadow-xs flex items-center justify-center text-gray-700 dark:text-gray-200 transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Categories Container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCuisine === cat.name;
          return (
            <div
              key={cat.name}
              onClick={() => onSelectCuisine(isSelected ? 'All' : cat.name)}
              className="flex flex-col items-center flex-shrink-0 cursor-pointer group select-none text-center"
            >
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 border-2 transition-all duration-300 transform group-hover:scale-105 ${
                  isSelected
                    ? 'border-brand-500 shadow-lg shadow-brand-500/25 ring-4 ring-brand-100 dark:ring-brand-900/50'
                    : 'border-transparent hover:border-brand-300 dark:hover:border-brand-500'
                }`}
              >
                <div className="w-full h-full rounded-full overflow-hidden shadow-sm bg-gray-100 dark:bg-slate-800">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
              </div>

              <span
                className={`mt-2 text-xs font-bold transition ${
                  isSelected
                    ? 'text-brand-600 dark:text-brand-400 font-black'
                    : 'text-gray-700 dark:text-gray-300 group-hover:text-brand-500'
                }`}
              >
                {cat.name}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium hidden sm:block">
                {cat.tag}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FoodCategoriesCarousel;
