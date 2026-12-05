import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import FloatingCartBar from '../components/FloatingCartBar';
import RestaurantConflictModal from '../components/RestaurantConflictModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';
import Wishlist3DCarousel from '../components/wishlist/Wishlist3DCarousel';
import {
  Heart,
  ArrowLeft,
  Search
} from 'lucide-react';

const WishlistPage = () => {
  const navigate = useNavigate();
  const { wishlistDetails, favoriteItems, toggleFavoriteItem } = useFavorites();
  const { cartItems, addToCart } = useCart();

  const [serverDishes, setServerDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [vegFilter, setVegFilter] = useState('ALL'); // 'ALL' | 'VEG' | 'NON_VEG'

  useEffect(() => {
    fetchWishlistServerItems();
  }, [favoriteItems]);

  const fetchWishlistServerItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/wishlist-items');
      if (res.data) {
        setServerDishes(res.data);
      }
    } catch (err) {
      console.error('Failed to load server wishlist items:', err);
    } finally {
      setLoading(false);
    }
  };

  const getItemQuantityInCart = (itemId) => {
    const found = cartItems.find((i) => i.itemId === itemId);
    return found ? found.quantity : 0;
  };

  const handleAddToCart = (dish) => {
    const restaurantObj = {
      id: dish.restaurantId,
      name: dish.restaurantName || 'Bengaluru Restaurant',
      address: dish.restaurantAddress || 'Bengaluru',
      deliveryFee: dish.deliveryFee || 35,
      deliveryTimeMin: dish.deliveryTimeMin || 30
    };
    addToCart(restaurantObj, dish);
  };

  // Combine server dishes and locally cached wishlistDetails
  const allDishes = useMemo(() => {
    const map = new Map();
    (wishlistDetails || []).forEach((d) => {
      if (favoriteItems.includes(d.id)) {
        map.set(d.id, d);
      }
    });
    (serverDishes || []).forEach((d) => {
      if (favoriteItems.includes(d.id)) {
        map.set(d.id, { ...(map.get(d.id) || {}), ...d });
      }
    });
    return Array.from(map.values());
  }, [serverDishes, wishlistDetails, favoriteItems]);

  // Filter items
  const filteredDishes = allDishes.filter((dish) => {
    if (
      search &&
      !dish.name?.toLowerCase().includes(search.toLowerCase()) &&
      !(dish.restaurantName && dish.restaurantName.toLowerCase().includes(search.toLowerCase()))
    ) {
      return false;
    }
    if (vegFilter === 'VEG' && !dish.isVeg) return false;
    if (vegFilter === 'NON_VEG' && dish.isVeg) return false;
    return true;
  });

  return (
    <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-28 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#F47B20]/5 rounded-full blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <Link
              to="/dashboard"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition flex items-center justify-center cursor-pointer"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Saved Dishes & Favourites
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5 font-normal">
                Quickly reorder and explore dishes you've saved
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs tabular-nums font-medium text-zinc-300">
              {favoriteItems.length} {favoriteItems.length === 1 ? 'dish' : 'dishes'} saved
            </span>
          </div>
        </div>

        {/* Search & Dietary Filter */}
        {allDishes.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#141417]/90 backdrop-blur-xl border border-white/10 shadow-lg">
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-3 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your favourites..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />
            </div>

            {/* Veg / Non-Veg Filter Pills */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {['ALL', 'VEG', 'NON_VEG'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setVegFilter(type)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    vegFilter === type
                      ? 'bg-[#F47B20] text-white shadow-sm'
                      : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {type === 'ALL' ? 'All' : type === 'VEG' ? 'Pure Veg' : 'Non-Veg'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3D CAROUSEL & CATALOGUE GRID */}
        <Wishlist3DCarousel
          dishes={filteredDishes}
          onAddToCart={handleAddToCart}
          onToggleFavorite={toggleFavoriteItem}
          isFavorite={(id) => favoriteItems.includes(id)}
          getItemQuantityInCart={getItemQuantityInCart}
        />
      </div>

      <FloatingCartBar />
      <RestaurantConflictModal />
    </CinematicSpotlight>
  );
};

export default WishlistPage;
