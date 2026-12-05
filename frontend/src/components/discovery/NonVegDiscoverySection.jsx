import React from 'react';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { Star, Plus, Drumstick, Heart, Check, Flame } from 'lucide-react';
import AddToCartButton from '../cart/AddToCartButton';

const NON_VEG_DISHES = [
  {
    id: 'nonveg-1',
    name: 'Meghana Special Chicken Biryani',
    price: 360,
    rating: 4.9,
    restaurantName: 'Meghana Foods',
    restaurantId: '6afb001b34d5ad61e1f49d82',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80',
    description: 'Signature fiery Andhra-style dum biryani served with tender boneless chicken bites & rich red gravy.',
    spice: 'Spicy'
  },
  {
    id: 'nonveg-2',
    name: 'Truffles All American Cheese Burger',
    price: 270,
    rating: 4.8,
    restaurantName: 'Truffles',
    restaurantId: '6afb001b34d5ad61e1f49d8b',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
    description: 'Signature juicy grilled beef/chicken patty loaded with double melted American cheddar, gherkins & mayo.',
    spice: 'Mild'
  },
  {
    id: 'nonveg-3',
    name: 'Andhra Chicken 65 Crispy',
    price: 330,
    rating: 4.8,
    restaurantName: 'Meghana Foods',
    restaurantId: '6afb001b34d5ad61e1f49d82',
    image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=500&q=80',
    description: 'Deep-fried succulent boneless chicken tossed with fresh curry leaves, green chilies & tangy Andhra spices.',
    spice: 'Very Spicy'
  },
  {
    id: 'nonveg-4',
    name: 'Smoky BBQ Grilled Chicken Steak',
    price: 340,
    rating: 4.7,
    restaurantName: 'Truffles',
    restaurantId: '6afb001b34d5ad61e1f49d8b',
    image: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?auto=format&fit=crop&w=500&q=80',
    description: 'Char-grilled herb marinated chicken served with buttered veggies, mashed potatoes & smoky reduction.',
    spice: 'Medium'
  }
];

export default function NonVegDiscoverySection() {
  const { addToCart, cartItems = [] } = useCart();
  const { toggleFavoriteItem, isFavoriteItem, toggleFavorite, isFavorite } = useFavorites();

  return (
    <section className="py-10 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F36B38]/10 text-[#F36B38] flex items-center justify-center">
              <Drumstick className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#17191C]">
                Non-Vegetarian Favourites
              </h3>
              <p className="text-xs text-[#77716B]">
                Sizzling kebabs, aromatic slow-cooked dum biryanis & gourmet grilled cuts
              </p>
            </div>
          </div>
        </div>

        {/* 4-Column Food Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {NON_VEG_DISHES.map((dish) => {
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

                    {/* Non-Veg Red Emblem */}
                    <div className="absolute top-2.5 left-2.5 p-1 rounded-lg bg-white/90 backdrop-blur-md shadow-xs">
                      <div className="w-3.5 h-3.5 border-2 border-red-600 flex items-center justify-center p-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
                      </div>
                    </div>

                    {/* Spice Level Indicator */}
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-amber-300 text-[10px] font-bold">
                      <Flame className="w-3 h-3 text-[#F36B38]" />
                      <span>{dish.spice}</span>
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
                      isVeg: false,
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
