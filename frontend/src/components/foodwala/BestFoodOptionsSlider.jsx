import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, UtensilsCrossed } from 'lucide-react';
import api from '../../api/axios';

// The authentic types of menu dishes from top Bengaluru restaurants
export const TOP_VALID_CATEGORIES = [
  {
    id: 'biryani',
    name: 'Biryani',
    categoryKey: 'Biryani',
    image: '/images/menu/meghana-special-biryani.jpg',
    description: 'Meghana Foods, Nagarjuna, Empire Restaurant, Biryani Zone'
  },
  {
    id: 'dosas',
    name: 'Dosas',
    categoryKey: 'Dosas',
    image: '/images/menu/benne-masala-dosa.jpg',
    description: 'Vidyarthi Bhavan, CTR, The Rameshwaram Cafe, Taaza Thindi'
  },
  {
    id: 'burgers',
    name: 'Burgers',
    categoryKey: 'Burgers',
    image: '/images/menu/truffles-chicken-cheese-burger.jpg',
    description: 'Truffles, Leon\'s Burgers & Wings, Toit Brewpub'
  },
  {
    id: 'pizza',
    name: 'Pizza',
    categoryKey: 'Pizza',
    image: '/images/menu/margherita-pizza.jpg',
    description: 'Brik Oven, Toit Brewpub'
  },
  {
    id: 'pastas',
    name: 'Pastas',
    categoryKey: 'Pastas',
    image: '/images/menu/arrabbiata-pasta.jpg',
    description: 'Brik Oven, Toit Brewpub'
  },
  {
    id: 'breakfast',
    name: 'Breakfast',
    categoryKey: 'Breakfast',
    image: '/images/menu/idli-vada.jpg',
    description: 'Brahmin\'s Coffee Bar, Veena Stores, MTR, Taaza Thindi'
  },
  {
    id: 'starters',
    name: 'Starters',
    categoryKey: 'Starters',
    image: '/images/menu/chicken-65.jpg',
    description: 'Meghana Foods, Nagarjuna, Empire Restaurant'
  },
  {
    id: 'main-course',
    name: 'Main Course',
    categoryKey: 'Main Course',
    image: '/images/menu/paneer-butter-masala.jpg',
    description: 'Meghana Foods, Nagarjuna, Empire Restaurant'
  },
  {
    id: 'desserts',
    name: 'Desserts',
    categoryKey: 'Desserts',
    image: '/images/menu/chocolate-truffle-cake.jpg',
    description: 'Corner House, Glen\'s Bakehouse, Truffles, Smoor'
  },
  {
    id: 'ice-cream',
    name: 'Ice Cream',
    categoryKey: 'Ice Cream',
    image: '/images/menu/chocolate-ice-cream.jpg',
    description: 'Corner House Ice Cream'
  },
  {
    id: 'sundaes',
    name: 'Sundaes',
    categoryKey: 'Sundaes',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80',
    description: 'Corner House Death by Chocolate & Special Sundaes'
  },
  {
    id: 'shakes',
    name: 'Shakes',
    categoryKey: 'Shakes',
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80',
    description: 'Corner House, Leon\'s, Truffles'
  },
  {
    id: 'chaats',
    name: 'Chaats',
    categoryKey: 'Chaats',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80',
    description: 'Anand Sweets and Savouries, Airlines Hotel'
  },
  {
    id: 'sweets',
    name: 'Sweets',
    categoryKey: 'Sweets',
    image: '/images/menu/mysore-pak.jpg',
    description: 'Anand Sweets, MTR 1924, Vidyarthi Bhavan'
  },
  {
    id: 'breads',
    name: 'Breads',
    categoryKey: 'Breads',
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=400&q=80',
    description: 'Malabar Parotta, Butter Naan, Rotis'
  },
  {
    id: 'rice',
    name: 'Rice',
    categoryKey: 'Rice',
    image: '/images/menu/empire-ghee-rice.jpg',
    description: 'Ghee Rice, Jeera Rice, Fried Rice'
  },
  {
    id: 'snacks',
    name: 'Snacks',
    categoryKey: 'Snacks',
    image: '/images/menu/burmese-samosa.jpg',
    description: 'Veena Stores, Airlines Hotel, Brahmin\'s'
  },
  {
    id: 'sides',
    name: 'Sides',
    categoryKey: 'Sides',
    image: '/images/menu/nachos.jpg',
    description: 'Toit Brewpub, Truffles, Brik Oven'
  },
  {
    id: 'salads',
    name: 'Salads',
    categoryKey: 'Salads',
    image: '/images/menu/tea-leaf-salad.jpg',
    description: 'Toit, Brik Oven, Third Wave Coffee'
  },
  {
    id: 'soups',
    name: 'Soups',
    categoryKey: 'Soups',
    image: '/images/menu/samosa-soup.jpg',
    description: 'Toit, Glen\'s Bakehouse, Empire'
  },
  {
    id: 'tandoori',
    name: 'Tandoori',
    categoryKey: 'Tandoori',
    image: '/images/menu/empire-tandoori-chicken.jpg',
    description: 'Empire Restaurant, Nagarjuna'
  },
  {
    id: 'wraps',
    name: 'Wraps',
    categoryKey: 'Wraps',
    image: '/images/menu/truffles-egg-wrap.jpg',
    description: 'Truffles, Leon\'s, Third Wave Coffee'
  },
  {
    id: 'wings',
    name: 'Wings',
    categoryKey: 'Wings',
    image: '/images/menu/chicken-wings.jpg',
    description: 'Leon\'s Burgers & Wings, Toit'
  },
  {
    id: 'bakery',
    name: 'Bakery',
    categoryKey: 'Bakery',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80',
    description: 'Glen\'s Bakehouse, Third Wave Coffee'
  },
  {
    id: 'coffee',
    name: 'Coffee',
    categoryKey: 'Coffee',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=400&q=80',
    description: 'Brahmin\'s Coffee Bar, Third Wave Coffee'
  },
  {
    id: 'beverages',
    name: 'Beverages',
    categoryKey: 'Beverages',
    image: '/images/menu/hot-chocolate.jpg',
    description: 'Third Wave Coffee, Corner House'
  },
  {
    id: 'thalis',
    name: 'Thalis',
    categoryKey: 'Thalis',
    image: '/images/menu/special-thali.jpg',
    description: 'MTR 1924, Nagarjuna, Meghana Foods'
  },
  {
    id: 'street-food',
    name: 'Street Food',
    categoryKey: 'Street Food',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80',
    description: 'The Rameshwaram Cafe, Airlines Hotel'
  },
  {
    id: 'fast-food',
    name: 'Fast Food',
    categoryKey: 'Fast Food',
    image: '/images/menu/truffles-chicken-cheese-burger.jpg',
    description: 'Truffles, Leon\'s, Taaza Thindi'
  }
];

export const BEST_FOOD_OPTIONS = TOP_VALID_CATEGORIES;

export default function BestFoodOptionsSlider({ selectedFood, onSelectFood, restaurants = [] }) {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);

  const [foodOptions, setFoodOptions] = useState(TOP_VALID_CATEGORIES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const res = await api.get('/restaurants/categories');
        if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
          setFoodOptions(res.data);
        }
      } catch (err) {
        console.warn('Using curated restaurant menu dish categories:', err.message);
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamically include any menu dish categories from approved active restaurants
  useEffect(() => {
    if (Array.isArray(restaurants) && restaurants.length > 0) {
      const extraDishes = Array.from(
        new Set(restaurants.flatMap((r) => r.menuCategories || []).filter(Boolean))
      );

      setFoodOptions((prev) => {
        const existingNames = new Set(prev.map((p) => p.name.toLowerCase().trim()));
        const additions = [];
        for (const d of extraDishes) {
          const dTrim = d.trim();
          if (!existingNames.has(dTrim.toLowerCase())) {
            existingNames.add(dTrim.toLowerCase());
            const matchRest = restaurants.find((r) =>
              r.menuCategories?.some((mc) => mc.toLowerCase().trim() === dTrim.toLowerCase())
            );
            const image = matchRest?.bannerImageUrl || matchRest?.logoUrl || '/images/menu/meghana-special-biryani.jpg';
            additions.push({
              id: dTrim.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              name: dTrim,
              categoryKey: dTrim,
              image: image,
              description: `${dTrim} Specialties`
            });
          }
        }
        if (additions.length > 0) {
          return [...prev, ...additions];
        }
        return prev;
      });
    }
  }, [restaurants]);

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Strictly filter out any dish types that do not provide any restaurants
  const displayableOptions = React.useMemo(() => {
    return foodOptions.filter((item) => {
      // 1. If backend provided itemCount, it must be > 0
      if (typeof item.itemCount === 'number' && item.itemCount <= 0) {
        return false;
      }
      // 2. If restaurants are loaded, verify at least one restaurant actually provides this category
      if (Array.isArray(restaurants) && restaurants.length > 0) {
        const key = (item.categoryKey || item.name || '').toLowerCase().trim();
        const hasRestaurant = restaurants.some((r) => {
          const matchMenu = r.menuCategories?.some((mc) => {
            const mcLower = mc.toLowerCase().trim();
            return mcLower === key || mcLower.includes(key) || key.includes(mcLower);
          });
          const matchCuisine = r.cuisineTypes?.some((c) => {
            const cLower = c.toLowerCase().trim();
            return cLower === key || cLower.includes(key) || key.includes(cLower);
          });
          return matchMenu || matchCuisine;
        });
        if (!hasRestaurant) {
          return false;
        }
      }
      return true;
    });
  }, [foodOptions, restaurants]);

  return (
    <section id="best-food-options-section" className="py-16 sm:py-20 bg-[#0B0B0B] text-white border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Left & Right Arrow Buttons */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Order our best food options
            </h2>
          </div>

          {/* Left and Right Navigation Arrow Buttons */}
          {displayableOptions.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                className="w-10 h-10 rounded-full bg-zinc-900/90 hover:bg-[#F47B20] active:scale-95 border border-white/10 text-white flex items-center justify-center transition-all shadow-md group"
                title="Previous food options"
                aria-label="Previous food options"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll('right')}
                className="w-10 h-10 rounded-full bg-zinc-900/90 hover:bg-[#F47B20] active:scale-95 border border-white/10 text-white flex items-center justify-center transition-all shadow-md group"
                title="Next food options"
                aria-label="Next food options"
              >
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          )}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="flex gap-6 overflow-hidden py-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex flex-col items-center animate-pulse flex-shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-zinc-900/80 border border-white/5" />
                <div className="w-16 h-3 bg-zinc-800 rounded-full mt-3" />
              </div>
            ))}
          </div>
        )}

        {/* DYNAMIC CATEGORIES LOADED FROM MONGODB (ONLY RESTAURANT-FETCHING CATEGORIES) */}
        {!loading && displayableOptions.length > 0 && (
          <div
            ref={scrollContainerRef}
            className="overflow-x-auto no-scrollbar scroll-smooth py-2"
          >
            <div className="flex items-center gap-6 sm:gap-8 min-w-max pb-3">
              {displayableOptions.map((item) => {
                const isSelected = selectedFood === item.name || selectedFood === item.categoryKey;

                return (
                  <button
                    key={item.id || item.name}
                    type="button"
                    onClick={() => {
                      if (onSelectFood) {
                        onSelectFood(item);
                      }
                      navigate(`/restaurants?food=${encodeURIComponent(item.name)}&category=${encodeURIComponent(item.categoryKey || item.name)}`);
                    }}
                    className="flex flex-col items-center flex-shrink-0 group cursor-pointer text-center focus:outline-none"
                    title={`${item.name}${item.description ? ` - ${item.description}` : ''}`}
                  >
                    {/* Circular Food Image Container */}
                    <div
                      className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden p-1 transition-all duration-300 ${
                        isSelected
                          ? 'ring-4 ring-[#F47B20] scale-105 shadow-lg shadow-[#F47B20]/30'
                          : 'group-hover:scale-105'
                      }`}
                    >
                      <div className="w-full h-full rounded-full overflow-hidden bg-zinc-900 border-2 border-white/10 group-hover:border-[#F47B20] transition-colors shadow-md">
                        <img
                          src={item.image || '/images/menu/meghana-special-biryani.jpg'}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/images/menu/meghana-special-biryani.jpg';
                          }}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>
                    </div>

                    {/* Food Item Label Underneath */}
                    <span
                      className={`mt-2.5 text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 truncate max-w-[110px] ${
                        isSelected
                          ? 'text-[#F47B20] font-bold'
                          : 'text-zinc-300 group-hover:text-white'
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
