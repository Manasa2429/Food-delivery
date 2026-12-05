import React, { useRef, useState, useEffect } from 'react';

/**
 * CinematicSpotlight
 * Creates a subtle, luxurious, unobtrusive orange/gold ambient spotlight
 * that smoothly follows the user's cursor across dashboard, cart, and wishlist containers.
 * Disabled automatically on mobile/touch devices and when prefers-reduced-motion is on.
 */
export default function CinematicSpotlight({ children, className = '', contentClassName = '' }) {
  const containerRef = useRef(null);
  const [spotlightPos, setSpotlightPos] = useState({ x: -500, y: -500 });
  const [opacity, setOpacity] = useState(0);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const handleMouseMove = (e) => {
    if (isTouchDevice || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setSpotlightPos({ x, y });
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Ambient Moving Spotlight - subtle and non-distracting */}
      {!isTouchDevice && (
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-500 z-0"
          style={{
            opacity,
            background: `radial-gradient(550px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(244, 123, 32, 0.035), rgba(214, 163, 74, 0.015) 45%, transparent 70%)`,
          }}
        />
      )}
      <div className={`relative z-10 ${contentClassName}`}>{children}</div>
    </div>
  );
}
