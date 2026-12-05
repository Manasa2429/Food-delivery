import React from 'react';

/**
 * Photorealistic Foreground Ingredients with Cinema-Lens Depth of Field Blur
 * Elements closest to the camera lens are softly blurred to produce authentic 3D spatial depth.
 */
export default function ForegroundParticles({ spices = [], mouseX = 0, mouseY = 0 }) {
  if (!spices || spices.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      {spices.map((spice, idx) => {
        // Higher parallax multiplier for foreground depth
        const parallaxX = mouseX * (idx % 2 === 0 ? 32 : -28) * (spice.scale || 1);
        const parallaxY = mouseY * (idx % 2 === 0 ? 24 : -20) * (spice.scale || 1);

        return (
          <div
            key={idx}
            className={`absolute transition-transform duration-300 ease-out ${
              spice.blur ? 'blur-[3px] opacity-75' : 'blur-[0.5px] opacity-90'
            }`}
            style={{
              left: `calc(50% + ${spice.x}vw)`,
              top: `calc(50% + ${spice.y}vh)`,
              transform: `translate(${parallaxX}px, ${parallaxY}px) rotate(${spice.rot}deg) scale(${spice.scale})`,
              transition: 'transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)'
            }}
          >
            {/* Organic Curry Leaf / Mint */}
            {spice.type === 'leaf' && (
              <div className="relative w-14 h-7 bg-gradient-to-r from-emerald-800 via-emerald-600 to-green-700 rounded-full shadow-2xl border-t border-emerald-400/40 transform -rotate-12">
                <div className="absolute inset-y-1/2 left-2 right-2 h-[1px] bg-emerald-300/40" />
              </div>
            )}

            {/* Whole Kashmiri Red Chili */}
            {spice.type === 'chili' && (
              <div className="relative w-20 h-5 bg-gradient-to-r from-rose-950 via-red-600 to-amber-600 rounded-full shadow-2xl transform rotate-45">
                <div className="absolute -left-1 top-1 w-2.5 h-2.5 rounded-full bg-emerald-700" />
                <div className="absolute inset-x-2 top-0.5 h-1 bg-white/30 rounded-full blur-[0.5px]" />
              </div>
            )}

            {/* Fresh Green Chili */}
            {spice.type === 'chili_green' && (
              <div className="relative w-16 h-4 bg-gradient-to-r from-emerald-950 via-green-600 to-lime-500 rounded-full shadow-2xl transform -rotate-30">
                <div className="absolute -left-1 top-0.5 w-2 h-2 rounded-full bg-emerald-900" />
                <div className="absolute inset-x-2 top-0.5 h-0.5 bg-white/40 rounded-full" />
              </div>
            )}

            {/* Churned White Butter Dollop */}
            {spice.type === 'butter' && (
              <div className="relative w-12 h-10 bg-gradient-to-br from-amber-50 via-yellow-100 to-amber-200 rounded-2xl shadow-xl border border-white/50 blur-[1px]">
                <div className="absolute top-1 left-2 w-4 h-2 bg-white/70 rounded-full blur-[0.5px]" />
              </div>
            )}

            {/* Whole Star Anise Pod */}
            {spice.type === 'staranise' && (
              <div className="relative w-14 h-14 flex items-center justify-center">
                <div className="w-12 h-12 bg-amber-950 rounded-full shadow-2xl border border-amber-900/60 flex items-center justify-center">
                  <div className="w-5 h-5 bg-amber-800 rounded-full shadow-inner" />
                </div>
              </div>
            )}

            {/* Green Cardamom Pod */}
            {spice.type === 'cardamom' && (
              <div className="relative w-8 h-12 bg-gradient-to-b from-lime-800 via-lime-600 to-emerald-900 rounded-full shadow-xl border border-lime-400/30">
                <div className="absolute inset-y-1 left-1/2 w-[1px] bg-lime-300/40" />
              </div>
            )}

            {/* Black Peppercorn Cluster */}
            {spice.type === 'pepper' && (
              <div className="relative w-6 h-6 rounded-full bg-gradient-to-br from-zinc-700 via-zinc-900 to-black shadow-lg border border-zinc-600/30">
                <div className="absolute top-1 left-1.5 w-1.5 h-1.5 rounded-full bg-zinc-400/50" />
              </div>
            )}

            {/* Caramelized Fried Onion (Birista) */}
            {spice.type === 'birista' && (
              <div className="relative w-16 h-2 bg-gradient-to-r from-amber-950 via-amber-800 to-yellow-900 rounded-full shadow-md transform rotate-12">
                <div className="absolute inset-0 bg-amber-700/20 rounded-full" />
              </div>
            )}

            {/* Saffron Basmati Rice Grain */}
            {spice.type === 'rice' && (
              <div className="relative w-12 h-2.5 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 rounded-full shadow-md transform -rotate-15">
                <div className="absolute inset-x-2 top-0.5 h-0.5 bg-white/60 rounded-full" />
              </div>
            )}

            {/* Mustard / Cumin / Podi grain fallback */}
            {['mustard', 'cumin', 'podi', 'blister', 'urad', 'ginger', 'sambar', 'turmeric', 'ghee', 'coriander'].includes(
              spice.type
            ) && (
              <div
                className="w-4 h-4 rounded-full shadow-lg"
                style={{
                  background:
                    spice.type === 'podi'
                      ? '#DC2626'
                      : spice.type === 'mustard'
                      ? '#18181B'
                      : spice.type === 'ghee'
                      ? '#FBBF24'
                      : spice.type === 'turmeric'
                      ? '#F59E0B'
                      : '#15803D'
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
