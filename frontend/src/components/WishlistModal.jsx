import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import {
  Heart,
  X,
  Plus,
  Minus,
  Store,
  ArrowRight,
  ShoppingBag,
  Trash2,
  Check
} from 'lucide-react';

const WishlistModal = ({ onClose }) => {
  const { favoriteItems, wishlistDetails, toggleFavoriteItem } = useFavorites();
  const { cartItems, addToCart, updateQuantity } = useCart();

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWishlistDishes();
  }, [favoriteItems, wishlistDetails]);

  const fetchWishlistDishes = async () => {
    if (!favoriteItems || favoriteItems.length === 0) {
      setDishes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.get('/users/wishlist-items');
      if (res.data && res.data.length > 0) {
        setDishes(res.data);
      } else if (wishlistDetails && wishlistDetails.length > 0) {
        setDishes(wishlistDetails.filter((d) => favoriteItems.includes(d.id)));
      } else {
        setDishes([]);
      }
    } catch (err) {
      console.error('Failed to load wishlist dishes:', err);
      if (wishlistDetails && wishlistDetails.length > 0) {
        setDishes(wishlistDetails.filter((d) => favoriteItems.includes(d.id)));
      }
    } finally {
      setLoading(false);
    }
  };
      console.error('Failed to load wishlist dishes:', err);
      setError('Could not load wishlist items.');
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
      name: dish.restaurantName,
      address: dish.restaurantAddress,
      deliveryFee: dish.deliveryFee || 35,
      deliveryTimeMin: dish.deliveryTimeMin || 30
    };
    addToCart(restaurantObj, dish);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-gray-100 dark:border-white/10 overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center shadow-xs">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2">
                Food Wishlist
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold">
                  {favoriteItems.length} {favoriteItems.length === 1 ? 'item' : 'items'}
                </span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Your bookmarked dishes from authentic Bengaluru eateries
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-3">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
              <p className="text-xs text-gray-400">Loading your favorite dishes...</p>
            </div>
          ) : favoriteItems.length === 0 || dishes.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 bg-red-50 dark:bg-red-950/30 rounded-full flex items-center justify-center mx-auto text-red-400">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Your food wishlist is empty
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                Explore our restaurant menus and tap the heart icon on any dish to save it here for fast ordering!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold shadow-md transition"
              >
                Browse Menus
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {dishes.map((dish) => {
                const qty = getItemQuantityInCart(dish.id);

                return (
                  <div
                    key={dish.id}
                    className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/10 transition flex items-center justify-between gap-4 group"
                  >
                    {/* Left: Dish thumbnail with veg badge */}
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-slate-700">
                      <img
                        src={dish.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'}
                        alt={dish.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        loading="lazy"
                      />
                      <div className="absolute top-1.5 left-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs p-1 rounded-md shadow-xs">
                        <span
                          className={`w-3 h-3 border-2 flex items-center justify-center rounded-xs ${
                            dish.isVeg ? 'border-emerald-600' : 'border-red-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              dish.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                            }`}
                          />
                        </span>
                      </div>
                    </div>

                    {/* Middle: Dish Details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-extrabold text-sm text-gray-900 dark:text-white truncate">
                        {dish.name}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-brand-600 dark:text-brand-400 font-bold">
                        <Store className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                        <Link
                          to={`/restaurants/${dish.restaurantId}`}
                          onClick={onClose}
                          className="hover:underline truncate"
                        >
                          {dish.restaurantName}
                        </Link>
                      </div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">
                        ₹{dish.price}
                      </p>
                    </div>

                    {/* Right: Quantity controls & Remove from wishlist */}
                    <div className="flex flex-col sm:flex-row items-center gap-2 flex-shrink-0">
                      {/* Add or Counter Button */}
                      {qty > 0 ? (
                        <div className="bg-white dark:bg-slate-900 text-brand-600 border border-brand-500 font-black text-xs px-2 py-1 rounded-xl shadow-xs flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, qty - 1)}
                            className="p-0.5 hover:bg-brand-50 dark:hover:bg-slate-800 rounded"
                          >
                            <Minus className="w-3.5 h-3.5 text-brand-600" />
                          </button>
                          <span className="w-4 text-center font-bold text-xs">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, qty + 1)}
                            className="p-0.5 hover:bg-brand-50 dark:hover:bg-slate-800 rounded"
                          >
                            <Plus className="w-3.5 h-3.5 text-brand-600" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(dish)}
                          className="px-3.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add to Cart
                        </button>
                      )}

                      {/* Remove from Wishlist Button */}
                      <button
                        type="button"
                        onClick={() => toggleFavoriteItem(dish.id)}
                        className="p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {dishes.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-slate-800/40 flex items-center justify-between gap-2">
            <Link
              to="/wishlist"
              onClick={onClose}
              className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
            >
              Open Full Wishlist Page <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/cart"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              View Cart
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistModal;
