import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * 2-Second Spark Effect:
 * Emits vibrant orange/golden spark particles around the shopping cart.
 * Lasts exactly ~2.0 seconds, gradually fades out, and cleanly unmounts.
 */
export default function CartSparks({ isSparking }) {
  // Generate 14 radiant spark particles with organic spreads and rotational vectors
  const particles = useMemo(() => {
    return Array.from({ length: 14 }).map((_, index) => {
      // Angles radiating primarily upwards and outwards (-165° to 15°)
      const angleDeg = -170 + index * 26 + (Math.random() * 12 - 6);
      const angleRad = (angleDeg * Math.PI) / 180;
      const distance = 24 + Math.random() * 26; // 24px - 50px

      const dx = Math.cos(angleRad) * distance;
      const dy = Math.sin(angleRad) * distance - 6; // Bias slightly upward

      const size = 5 + (index % 4) * 2; // 5px, 7px, 9px, 11px
      const isStar = index % 2 === 0;

      // Golden & FoodWala orange glowing palette
      const colors = ['#FFE79A', '#F47B20', '#D6A34A', '#FFA726', '#FFF9E6', '#FF5722'];
      const color = colors[index % colors.length];

      return {
        id: index,
        dx,
        dy,
        size,
        color,
        isStar,
        delay: (index % 3) * 0.04
      };
    });
  }, [isSparking]);

  return (
    <AnimatePresence>
      {isSparking && (
        <div
          className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center overflow-visible"
          aria-hidden="true"
        >
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{
                x: 0,
                y: -6,
                scale: 0.1,
                opacity: 1,
                rotate: 0
              }}
              animate={{
                x: [0, p.dx * 0.4, p.dx],
                y: [-6, p.dy * 0.5, p.dy],
                scale: [0.1, 1.3, 0.8, 0],
                opacity: [1, 1, 0.85, 0],
                rotate: [0, 90, 200]
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2.0, // Exactly approximately 2 seconds as requested
                ease: [0.16, 1, 0.3, 1],
                delay: p.delay
              }}
              style={{
                position: 'absolute',
                width: p.size,
                height: p.size
              }}
            >
              {p.isStar ? (
                // 4-Point Star Spark
                <svg
                  viewBox="0 0 24 24"
                  className="w-full h-full drop-shadow-[0_0_6px_rgba(244,123,32,0.9)]"
                  fill={p.color}
                >
                  <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                </svg>
              ) : (
                // Radiant Glowing Orb Spark
                <div
                  className="w-full h-full rounded-full shadow-[0_0_8px_rgba(255,215,0,0.9)]"
                  style={{
                    backgroundColor: p.color,
                    boxShadow: `0 0 10px ${p.color}, 0 0 4px #ffffff`
                  }}
                />
              )}
            </motion.div>
          ))}

          {/* Central subtle flare pulse at the top of the basket */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: [0.2, 1.6, 2.2], opacity: [0.9, 0.4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            className="absolute top-1 w-6 h-6 rounded-full bg-gradient-to-r from-[#F47B20] to-[#D6A34A] blur-xs"
          />
        </div>
      )}
    </AnimatePresence>
  );
}
