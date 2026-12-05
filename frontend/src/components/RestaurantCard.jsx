import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, MapPin, Bike } from 'lucide-react';
import { getRestaurantAmbianceImage } from '../utils/restaurantImages';

const RestaurantCard = ({ restaurant }) => {
  const {
    id,
    name,
    cuisineTypes,
    rating,
    deliveryTimeMin,
    deliveryFee,
    priceForTwo,
    isVegOnly,
    distanceKm,
    address,
  } = restaurant;

  // Use genuine restaurant venue ambiance / architecture photo (not food plate)
  const ambiancePhoto = getRestaurantAmbianceImage(restaurant);
  const isClosed = restaurant.open === false || restaurant.isOpen === false;

  return (
    <Link
      to={`/restaurants/${id}`}
      className={`group flex flex-col bg-white dark:bg-slate-900/90 rounded-3xl overflow-hidden border shadow-xs hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer relative ${
        isClosed
          ? 'border-rose-900/30 opacity-75'
          : 'border-gray-100 dark:border-white/10 hover:border-brand-500/40 dark:hover:border-brand-500/50'
      }`}
    >
      {/* Restaurant Storefront / Dining Ambiance Photo */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={ambiancePhoto}
          alt={`${name} Ambiance`}
          className={`w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out ${
            isClosed ? 'grayscale-[0.3]' : ''
          }`}
          loading="lazy"
        />

        {/* Subtle dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 opacity-80 group-hover:opacity-90 transition-opacity"></div>

        {/* Store Unavailable Overlay */}
        {isClosed && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center z-20 pointer-events-none p-3 text-center">
            <span className="px-3 py-1 bg-rose-600/90 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Currently Unavailable
            </span>
            <span className="text-[10px] text-zinc-300 font-medium mt-1">
              Store Closed • Not taking orders
            </span>
          </div>
        )}

        {/* Top Badge: Rating */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <div className="flex items-center gap-1 bg-emerald-600/95 backdrop-blur-md text-white text-xs font-black px-2.5 py-1 rounded-xl shadow-lg">
            <span>{rating ? rating.toFixed(1) : '4.5'}</span>
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
        </div>

        {/* Status / Pure Veg Indicator */}
        {isClosed ? (
          <div className="absolute top-3 left-3 bg-rose-600/90 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-xl shadow-md z-10">
            Unavailable
          </div>
        ) : isVegOnly ? (
          <div className="absolute top-3 left-3 bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-xl shadow-md z-10">
            🌱 Pure Veg
          </div>
        ) : null}

        {/* Bottom Banner Info: Delivery time & Cost for Two */}
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-white text-xs font-bold drop-shadow-sm">
          <span className="bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center gap-1 text-[11px]">
            <Clock className="w-3 h-3 text-amber-400" />
            {deliveryTimeMin || 25} MINS
          </span>

          <span className="bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-xl text-[11px]">
            ₹{priceForTwo ? Math.round(priceForTwo) : 400} FOR TWO
          </span>
        </div>
      </div>

      {/* Details Container */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-2">
        <div>
          <div className="flex items-center justify-between gap-1">
            <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg group-hover:text-brand-500 transition-colors line-clamp-1">
              {name}
            </h3>
            {isClosed && (
              <span className="px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-500 text-[10px] font-bold uppercase tracking-wider shrink-0">
                Closed
              </span>
            )}
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium line-clamp-1 mt-0.5">
            {cuisineTypes ? cuisineTypes.join(' • ') : 'Authentic Delicacies'}
          </p>
        </div>

        {/* Location & Delivery Fee Specs */}
        <div className="pt-3 border-t border-gray-100 dark:border-white/10 flex items-center justify-between text-xs text-gray-600 dark:text-gray-300 font-semibold">
          <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 truncate max-w-[130px]">
            <MapPin className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
            <span className="truncate">{address || 'Bengaluru'}</span>
          </div>

          <div className="flex items-center gap-2">
            {distanceKm != null && (
              <span className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
                {distanceKm} km
              </span>
            )}
            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-lg border border-emerald-200/50 dark:border-emerald-800/40">
              <Bike className="w-3 h-3" />
              <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee || 35}`}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
