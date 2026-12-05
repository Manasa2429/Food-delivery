import React from 'react';
import { motion } from 'framer-motion';
import CartSparks from './CartSparks';

/**
 * Realistic Supermarket Shopping Cart Trolley
 * Features:
 * - Real-world supermarket trolley geometry with handle, wire basket, undercarriage & two wheels.
 * - Empty state with clean subtle dark interior wireframe.
 * - Loaded state showing actual food item images clipped inside the basket with front wire overlay.
 * - Receiving physical bounce and enlargement (1.18x) animation.
 * - 2-second celebration spark particles.
 */
export default function RealisticCartTrolley({
  cartItems = [],
  isReceiving = false,
  isSparking = false,
  className = ''
}) {
  const itemCount = cartItems.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0);
  const hasItems = cartItems.length > 0;

  // Extract up to 2 distinct food images for realistic in-basket visual placement
  const visibleFoodThumbnails = hasItems ? cartItems.slice(0, 2) : [];
  const extraItemsCount = hasItems && cartItems.length > 2 ? cartItems.length - 2 : 0;

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {/* 2-Second Spark Effect Emitter (Radiates from basket opening) */}
      <CartSparks isSparking={isSparking} />

      {/* Main Animated Cart Trolley Container */}
      <motion.div
        animate={
          isReceiving
            ? {
                scale: [1, 1.22, 0.94, 1.05, 1],
                y: [0, -3.5, 2, -1, 0],
                rotate: [0, -2, 1.5, -0.5, 0],
                filter: [
                  'drop-shadow(0 0 0px rgba(244,123,32,0))',
                  'drop-shadow(0 0 12px rgba(244,123,32,0.85))',
                  'drop-shadow(0 0 5px rgba(214,163,74,0.45))',
                  'drop-shadow(0 0 0px rgba(244,123,32,0))'
                ]
              }
            : {
                scale: 1,
                y: 0,
                rotate: 0,
                filter: 'drop-shadow(0 0 0px rgba(0,0,0,0))'
              }
        }
        transition={{
          duration: 0.65, // Coordinated 500-800ms timing
          ease: [0.16, 1, 0.3, 1]
        }}
        className="relative w-10 h-9 sm:w-11 sm:h-10 flex items-center justify-center"
      >
        {/* Exact Dead Center of the Cart Trolley Target */}
        <div
          id="navbar-trolley-target"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 pointer-events-none"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 56 46"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Metallic Gold Gradient for Wireframe */}
            <linearGradient id="trolleyMetalGold" x1="0" y1="0" x2="56" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F47B20" />
              <stop offset="45%" stopColor="#FFE082" />
              <stop offset="70%" stopColor="#D6A34A" />
              <stop offset="100%" stopColor="#F47B20" />
            </linearGradient>

            {/* Handle Grip Gradient */}
            <linearGradient id="handleGrip" x1="0" y1="0" x2="10" y2="10" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#D6A34A" />
            </linearGradient>

            {/* Subtle Wheel Hub Gradient */}
            <radialGradient id="wheelHub" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF2C2" />
              <stop offset="60%" stopColor="#F47B20" />
              <stop offset="100%" stopColor="#7c2d12" />
            </radialGradient>

            {/* Basket Interior Clip Path (trapezoid bounds of the trolley basket) */}
            <clipPath id="trolleyBasketClip">
              <path d="M14.5 13.5 L46.5 15.5 L41.5 30 L19.5 30 Z" />
            </clipPath>
          </defs>

          {/* ===================================================================
              1. BASKET INTERIOR BACKGROUND
              =================================================================== */}
          <path
            d="M14.5 13.5 L46.5 15.5 L41.5 30 L19.5 30 Z"
            fill={hasItems ? '#121214' : '#141417'}
            stroke="none"
          />

          {/* Empty Interior Wire Grid (Only visible when empty) */}
          {!hasItems && (
            <g opacity="0.35" stroke="#71717A" strokeWidth="0.8">
              <line x1="17" y1="18" x2="44.5" y2="19" strokeDasharray="1.5 1.5" />
              <line x1="18.5" y1="24" x2="42.5" y2="25" strokeDasharray="1.5 1.5" />
              <line x1="24" y1="14" x2="23" y2="30" />
              <line x1="32" y1="14.5" x2="31" y2="30" />
              <line x1="40" y1="15" x2="38.5" y2="30" />
            </g>
          )}

          {/* ===================================================================
              2. REALISTIC FOOD ITEMS SITTING INSIDE BASKET (Clipped to basket)
              =================================================================== */}
          {hasItems && (
            <g clipPath="url(#trolleyBasketClip)">
              {/* Item 1 (Positioned in lower-right of basket) */}
              {visibleFoodThumbnails[0] && (
                <g transform="translate(26, 15)">
                  <image
                    href={
                      visibleFoodThumbnails[0].imageUrl ||
                      visibleFoodThumbnails[0].image ||
                      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80'
                    }
                    x="0"
                    y="0"
                    width="15"
                    height="15"
                    preserveAspectRatio="xMidYMid slice"
                    className="rounded-full"
                  />
                  {/* Miniature shadow under dish */}
                  <ellipse cx="7.5" cy="14.5" rx="6.5" ry="1.5" fill="black" opacity="0.45" />
                </g>
              )}

              {/* Item 2 (Staggered to the left & slightly elevated) */}
              {visibleFoodThumbnails[1] && (
                <g transform="translate(16, 16.5)">
                  <image
                    href={
                      visibleFoodThumbnails[1].imageUrl ||
                      visibleFoodThumbnails[1].image ||
                      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=100&q=80'
                    }
                    x="0"
                    y="0"
                    width="14"
                    height="14"
                    preserveAspectRatio="xMidYMid slice"
                    className="rounded-full"
                  />
                  <ellipse cx="7" cy="13.5" rx="6" ry="1.2" fill="black" opacity="0.45" />
                </g>
              )}

              {/* Extra Items Indicator Badge (+N) inside basket */}
              {extraItemsCount > 0 && (
                <g transform="translate(35, 16.5)">
                  <rect x="0" y="0" width="10" height="9" rx="3.5" fill="#F47B20" />
                  <text
                    x="5"
                    y="7"
                    textAnchor="middle"
                    fill="white"
                    fontSize="6"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    +{extraItemsCount}
                  </text>
                </g>
              )}
            </g>
          )}

          {/* ===================================================================
              3. TROLLEY BASKET WIREFRAME OVERLAY (Wires physically in front of food)
              =================================================================== */}
          {/* Basket Outer Rim & Contour */}
          <path
            d="M13 12.5 L47 15 L41.5 30 L19 30 Z"
            fill="none"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Top Reinforced Rim Bar */}
          <line
            x1="12.5"
            y1="12.5"
            x2="48"
            y2="15.2"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Horizontal Lattice Wires */}
          <line
            x1="16.5"
            y1="18.5"
            x2="44.5"
            y2="20"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="0.9"
            strokeOpacity="0.85"
          />
          <line
            x1="18"
            y1="24.5"
            x2="43"
            y2="25.5"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="0.9"
            strokeOpacity="0.85"
          />

          {/* Vertical Rib Wires */}
          <line x1="24" y1="14" x2="22.5" y2="30" stroke="url(#trolleyMetalGold)" strokeWidth="0.9" strokeOpacity="0.85" />
          <line x1="31" y1="14.5" x2="29.5" y2="30" stroke="url(#trolleyMetalGold)" strokeWidth="0.9" strokeOpacity="0.85" />
          <line x1="38" y1="15" x2="36.5" y2="30" stroke="url(#trolleyMetalGold)" strokeWidth="0.9" strokeOpacity="0.85" />
          <line x1="44" y1="15.2" x2="41" y2="30" stroke="url(#trolleyMetalGold)" strokeWidth="0.9" strokeOpacity="0.85" />

          {/* ===================================================================
              4. HANDLE & REAR FRAME
              =================================================================== */}
          {/* Angled Handle Tube Bar */}
          <path
            d="M6 7.5 L13 13.5"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Ergonomic Handle Rubber Grip */}
          <line
            x1="4.5"
            y1="6"
            x2="8.5"
            y2="9.5"
            stroke="url(#handleGrip)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* ===================================================================
              5. UNDERCARRIAGE CHASSIS (Bottom Tray & Wheel Mounts)
              =================================================================== */}
          {/* Rear Leg Strut down to Rear Wheel */}
          <path
            d="M19 30 L17.5 37"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Diagonal Heavy-Duty Chassis Beam connecting to front wheel */}
          <path
            d="M17.5 37 L38.5 37 L34 30"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Front Castor Swivel Fork */}
          <path
            d="M38.5 34.5 L38.5 37"
            stroke="url(#trolleyMetalGold)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* ===================================================================
              6. TWO REALISTIC SUPERMARKET WHEELS (Tire, Rim, Hub Axle)
              =================================================================== */}
          {/* REAR WHEEL */}
          <g transform="translate(17.5, 38.5)">
            {/* Outer Rubber Tire */}
            <circle cx="0" cy="0" r="4.2" fill="#1C1C1E" stroke="#3F3F46" strokeWidth="0.8" />
            {/* Metal Wheel Rim */}
            <circle cx="0" cy="0" r="2.6" fill="#27272A" stroke="#D6A34A" strokeWidth="0.8" />
            {/* Center Axle Nut */}
            <circle cx="0" cy="0" r="1.2" fill="url(#wheelHub)" />
          </g>

          {/* FRONT WHEEL (Swivel Wheel) */}
          <g transform="translate(38.5, 38.5)">
            {/* Outer Rubber Tire */}
            <circle cx="0" cy="0" r="4.2" fill="#1C1C1E" stroke="#3F3F46" strokeWidth="0.8" />
            {/* Metal Wheel Rim */}
            <circle cx="0" cy="0" r="2.6" fill="#27272A" stroke="#D6A34A" strokeWidth="0.8" />
            {/* Center Axle Nut */}
            <circle cx="0" cy="0" r="1.2" fill="url(#wheelHub)" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
