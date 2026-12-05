import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';

/**
 * Cinematic Add-to-Cart Flying Food Animation
 * Features:
 * - Fluid medium speed (0.82s) continuous motion with ZERO intermediate stops.
 * - Lands directly in the dead center of the cart trolley icon (#navbar-trolley-target).
 * - Full opacity throughout flight — never fades or disappears early in mid-air.
 * - Scales down to 0.32 (natural basket size) and cleanly drops directly into the cart.
 * - Synchronized arrival triggers trolley bounce, badge increment, and sparks right as it lands.
 * - Respects prefers-reduced-motion preferences.
 */
export default function CartFlyingImage() {
  const { flyingItems } = useCart();

  // Check prefers-reduced-motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const duration = prefersReducedMotion ? 0.1 : 0.82; // 0.82s fluid medium speed

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      <AnimatePresence>
        {flyingItems &&
          flyingItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX,
                y: item.startY,
                scale: 1,
                opacity: 1,
                rotate: 0
              }}
              animate={{
                x: item.targetX,
                y: item.targetY,
                scale: 0.32,
                opacity: 1,
                rotate: -6
              }}
              exit={{
                scale: 0.15,
                opacity: 0,
                transition: { duration: 0.12, ease: 'easeIn' }
              }}
              transition={{
                duration: duration,
                x: {
                  duration: duration,
                  ease: [0.32, 0.05, 0.18, 1.0] // Continuous forward glide, NO intermediate stops
                },
                y: {
                  duration: duration,
                  ease: [0.12, 0.75, 0.22, 1.0] // Lifts and curves directly into center of cart
                },
                scale: {
                  duration: duration,
                  ease: [0.32, 0, 0.2, 1]
                },
                rotate: {
                  duration: duration,
                  ease: 'easeInOut'
                }
              }}
              className="fixed top-0 left-0 pointer-events-none"
              style={{ willChange: 'transform' }}
            >
              {/* Centered child container guarantees coordinate center precision */}
              <div className="relative -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                {/* Outer Golden Glow Aura */}
                <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-[#F47B20]/60 via-[#FFE082]/40 to-[#D6A34A]/60 blur-md opacity-80" />

                {/* Golden-rimmed Food Thumbnail */}
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#D6A34A] ring-2 ring-[#F47B20]/60 shadow-[0_0_25px_rgba(244,123,32,0.85),0_0_12px_rgba(214,163,74,0.6)] bg-black p-0.5">
                  <img
                    src={
                      item.imageUrl ||
                      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={item.name || 'Dish'}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}
