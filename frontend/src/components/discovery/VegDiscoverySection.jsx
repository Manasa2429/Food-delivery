import React from 'react';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { Star, Plus, Leaf, Heart, Check } from 'lucide-react';
import AddToCartButton from '../cart/AddToCartButton';

const VEG_DISHES = [
  {
    id: 'veg-1',
    name: 'Benne Masala Dosa',
    price: 130,
    rating: 4.9,
    restaurantName: 'CTR Shri Sagar',
    restaurantId: '6afb001b34d5ad61e1f49d87',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=500&q=80',
    description: 'Crisp golden brown dosa lathered with rich fresh white butter, spiced potato filling & mint chutney.'
  },
  {
    id: 'veg-2',
    name: 'Steamed Button Ghee Idli',
    price: 95,
    rating: 4.8,
    restaurantName: 'Vidyarthi Bhavan',
    restaurantId: '6afb001b34d5ad61e1f49d84',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80',
    description: 'Pillowy mini idlis drenched in aromatic cow ghee, served with thick spiced lentil sambar.'
  },
  {
    id: 'veg-3',
    name: 'Paneer Tikka Lababdar',
    price: 290,
    rating: 4.7,
    restaurantName: 'The Bangalore Kitchen',
    restaurantId: '6afb001b34d5ad61e1f49d89',
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80',
    description: 'Charcoal grilled cottage cheese chunks simmered in a luscious creamy tomato and cashew nut gravy.'
  },
  {
    id: 'veg-4',
    name: 'Truffles Crispy Veggie Burger',
    price: 210,
    rating: 4.7,
    restaurantName: 'Truffles',
    restaurantId: '6afb001b34d5ad61e1f49d8b',
    image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=500&q=80',
    description: 'Golden-crumbed spiced vegetable patty with crisp iceberg lettuce, tomatoes, and garlic aioli.'
  }
];

export default function VegDiscoverySection() {
  const { addToCart, cartItems = [] } = useCart();
  const { toggleFavoriteItem, isFavoriteItem, toggleFavorite, isFavorite } = useFavorites();

  return (
    <section className="py-10 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#17191C]">
                Pure Vegetarian Delights
              </h3>
              <p className="text-xs text-[#77716B]">
                Handcrafted pure-vegetarian culinary treasures from top Bengaluru heritage kitchens
              </p>
            </div>
          </div>
        </div>

        {/* 4-Column Food Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VEG_DISHES.map((dish) => {
            const inCart = (cartItems || []).some(
              (item) => (item.itemId || item.id) === dish.id || item.name === dish.name
            );
            const fav = isFavoriteItem ? isFavoriteItem(dish.id) : (isFavorite ? isFavorite(dish.id) : false);

            return (
              <div
                key={dish.id}
                className="bg-white rounded-3xl p-3.5 shadow-sm hover:shadow-xl transition-all duration-300 border border-amber-100 flex flex-col justify-between group"
              >
                <div>
                  {/* Image Container */}
                  <div className="relative h-44 rounded-2xl overflow-hidden bg-gray-100 mb-3">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Veg Emblem */}
                    <div className="absolute top-2.5 left-2.5 p-1 rounded-lg bg-white/90 backdrop-blur-md shadow-xs">
                      <div className="w-3.5 h-3.5 border-2 border-emerald-600 flex items-center justify-center p-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      </div>
                    </div>

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (toggleFavoriteItem) {
                          toggleFavoriteItem(dish.id, dish, { id: dish.restaurantId, name: dish.restaurantName });
                        } else if (toggleFavorite) {
                          toggleFavorite(dish.id);
                        }
                      }}
                      className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/80 backdrop-blur-md hover:bg-white text-gray-600 transition shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${fav ? 'text-red-500 fill-red-500' : 'text-gray-600'}`}
                      />
                    </button>

                    {/* Rating Pill */}
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-[#E7B96B] text-[#E7B96B]" />
                      <span>{dish.rating}</span>
                    </div>
                  </div>

                  {/* Text Details */}
                  <div className="px-1">
                    <span className="text-[10px] uppercase font-bold text-[#F36B38] block">
                      {dish.restaurantName}
                    </span>
                    <h4 className="text-sm font-black text-[#17191C] leading-snug mt-0.5">
                      {dish.name}
                    </h4>
                    <p className="text-[11px] text-[#77716B] line-clamp-2 mt-1 leading-normal">
                      {dish.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Bar: Price & Add to Cart */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between px-1">
                  <div>
                    <span className="text-[10px] text-[#77716B] uppercase font-bold block">
                      Price
                    </span>
                    <span className="text-base font-black text-[#17191C]">
                      ₹{dish.price}
                    </span>
                  </div>

                  <AddToCartButton
                    dish={{
                      id: dish.id,
                      name: dish.name,
                      price: dish.price,
                      restaurantId: dish.restaurantId,
                      restaurantName: dish.restaurantName,
                      isVeg: true,
                      imageUrl: dish.image
                    }}
                    restaurant={{
                      id: dish.restaurantId,
                      name: dish.restaurantName,
                      deliveryFee: 35
                    }}
                    size="sm"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
