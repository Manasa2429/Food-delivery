import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { ChevronLeft, ChevronRight, Star, Plus, Minus, Flame, Store, Heart } from 'lucide-react';
import AddToCartButton from './cart/AddToCartButton';

const TRENDING_DISHES = [
  {
    id: '6afb001b34d5ad61e1f49d83',
    name: 'Meghana Special Chicken Biryani',
    price: 360,
    rating: 4.9,
    isVeg: false,
    restaurantId: '6afb001b34d5ad61e1f49d82',
    restaurantName: 'Meghana Foods',
    restaurantAddress: 'Koramangala, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80',
    description: 'Signature fiery Andhra dum biryani served with spicy boneless chicken cubes.',
  },
  {
    id: 'ctr-benne-dosa',
    name: 'CTR Crispy Benne Masala Dosa',
    price: 120,
    rating: 4.9,
    isVeg: true,
    restaurantId: '6afb001c34d5ad61e1f49dae',
    restaurantName: 'Central Tiffin Room (CTR)',
    restaurantAddress: 'Malleshwaram, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80',
    description: 'Golden crispy exterior with a melting butter center, served with coconut chutney.',
  },
  {
    id: 'brik-margherita',
    name: 'Artisanal Margherita Sourdough',
    price: 460,
    rating: 4.8,
    isVeg: true,
    restaurantId: '6afb001b34d5ad61e1f49d9e',
    restaurantName: 'Brik Oven',
    restaurantAddress: 'Indiranagar, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
    description: '48-hour fermented sourdough with fresh mozzarella, basil, and San Marzano tomatoes.',
  },
  {
    id: 'cornerhouse-dbc',
    name: 'Death By Chocolate Sundae',
    price: 290,
    rating: 4.9,
    isVeg: true,
    restaurantId: '6afb001d34d5ad61e1f49dca',
    restaurantName: 'Corner House Ice Cream',
    restaurantAddress: 'Residency Road, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=500&q=80',
    description: 'Rich chocolate pastry, scoops of vanilla, drenched in hot fudge and toasted nuts.',
  },
  {
    id: 'vidyarthi-masala-dosa',
    name: 'Ghee Roast Masala Dosa',
    price: 110,
    rating: 4.9,
    isVeg: true,
    restaurantId: '6afb001b34d5ad61e1f49d96',
    restaurantName: 'Vidyarthi Bhavan',
    restaurantAddress: 'Basavanagudi, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=500&q=80',
    description: 'The iconic thick and crispy dosa roasted in pure desi ghee, served with potato sagu.',
  },
  {
    id: 'empire-kebab',
    name: 'Empire Special Chicken Kebab',
    price: 270,
    rating: 4.7,
    isVeg: false,
    restaurantId: '6afb001c34d5ad61e1f49da6',
    restaurantName: 'Empire Restaurant',
    restaurantAddress: 'Church Street, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=500&q=80',
    description: 'Deep-fried spicy chicken kebab with green chilli paste and signature mint chutney.',
  },
];

const TrendingDishesCarousel = () => {
  const scrollRef = useRef(null);
  const { cartItems, addToCart, updateQuantity } = useCart();
  const { isFavoriteItem, toggleFavoriteItem } = useFavorites();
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
      const offset = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  const getItemQuantity = (dishId) => {
    const found = cartItems.find((i) => i.itemId === dishId);
    return found ? found.quantity : 0;
  };

  const handleAddDish = (dish) => {
    const restaurantObj = {
      id: dish.restaurantId,
      name: dish.restaurantName,
      address: dish.restaurantAddress,
      deliveryFee: 35,
    };
    const itemObj = {
      id: dish.id,
      name: dish.name,
      price: dish.price,
      isVeg: dish.isVeg,
      imageUrl: dish.imageUrl,
    };
    addToCart(restaurantObj, itemObj);
  };

  return (
    <section className="space-y-4 py-2">
      {/* Header with Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Trending Dishes Near You</span>
            <Flame className="w-5 h-5 text-orange-500 fill-orange-400" />
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Most ordered signature dishes across Bengaluru foodies right now
          </p>
        </div>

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

      {/* Horizontal Carousel */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
      >
        {TRENDING_DISHES.map((dish) => {
          const qty = getItemQuantity(dish.id);

          return (
            <div
              key={dish.id}
              className="w-64 sm:w-72 flex-shrink-0 bg-white dark:bg-slate-900/90 rounded-3xl overflow-hidden border border-gray-100 dark:border-white/10 shadow-xs hover:shadow-xl hover:border-brand-500/40 dark:hover:border-brand-500/50 transition-all duration-300 flex flex-col justify-between group"
            >
              {/* Image & Badges */}
              <div className="relative h-40 sm:h-44 w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  loading="lazy"
                />

                {/* Veg / Non-Veg Tag */}
                <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-1.5 rounded-lg shadow-sm">
                  <span
                    className={`w-3.5 h-3.5 border-2 flex items-center justify-center rounded-xs ${
                      dish.isVeg ? 'border-emerald-600' : 'border-red-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        dish.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                      }`}
                    ></span>
                  </span>
                </div>

                {/* Rating */}
                <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[11px] font-black px-2 py-0.5 rounded-lg shadow flex items-center gap-1">
                  <span>{dish.rating}</span>
                  <Star className="w-3 h-3 fill-current" />
                </div>

                {/* Heart Wishlist Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFavoriteItem(dish.id, dish, { id: dish.restaurantId, name: dish.restaurantName });
                  }}
                  className="absolute bottom-3 right-3 p-2 bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-900 backdrop-blur-md rounded-full shadow-md transition transform hover:scale-115 active:scale-90 group z-10"
                  title={isFavoriteItem(dish.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-label="Toggle dish wishlist"
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-colors ${
                      isFavoriteItem(dish.id)
                        ? 'text-red-500 fill-red-500'
                        : 'text-gray-400 group-hover:text-red-500'
                    }`}
                  />
                </button>
              </div>

              {/* Details & Actions */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white line-clamp-1 group-hover:text-brand-500 transition">
                    {dish.name}
                  </h3>
                  <Link
                    to={`/restaurants/${dish.restaurantId}`}
                    className="text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 font-semibold flex items-center gap-1 truncate"
                  >
                    <Store className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{dish.restaurantName}</span>
                  </Link>
                  <p className="text-[11px] text-gray-400 dark:text-gray-400 line-clamp-2 leading-relaxed">
                    {dish.description}
                  </p>
                </div>

                {/* Price and Add to Cart Button */}
                <div className="pt-2 border-t border-gray-100 dark:border-white/10 flex items-center justify-between">
                  <span className="font-black text-sm text-gray-900 dark:text-white">₹{dish.price}</span>

                  <AddToCartButton
                    dish={dish}
                    restaurant={{
                      id: dish.restaurantId,
                      name: dish.restaurantName,
                      address: dish.restaurantAddress,
                      deliveryFee: 35
                    }}
                    size="sm"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default TrendingDishesCarousel;
