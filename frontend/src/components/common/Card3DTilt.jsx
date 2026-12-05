import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * Card3DTilt
 * Wraps content in a refined, subtle 3D card that tilts smoothly following cursor movement.
 * Provides subtle tactile elevation without distracting or distorting text.
 * Automatically disabled on touch screens / mobile.
 */
export default function Card3DTilt({
  children,
  className = '',
  maxTilt = 3.5, // Subtle, controlled tilt in degrees
  glowColor = 'rgba(244, 123, 32, 0.15)',
  onClick,
  style = {}
}) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  // Motion values for smooth interpolation
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs for fluid, premium tactile feel
  const mouseX = useSpring(x, { stiffness: 260, damping: 28 });
  const mouseY = useSpring(y, { stiffness: 260, damping: 28 });

  // Transform coordinates to gentle 3D tilt angles
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  const handleMouseMove = (e) => {
    if (isTouchDevice || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width === 0 || height === 0) return;

    const mouseFromLeft = e.clientX - rect.left;
    const mouseFromTop = e.clientY - rect.top;

    x.set(mouseFromLeft / width - 0.5);
    y.set(mouseFromTop / height - 0.5);
  };

  const handleMouseEnter = () => {
    if (!isTouchDevice) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        perspective: 1200,
        transformStyle: 'preserve-3d',
        ...style
      }}
      className={`relative ${className}`}
    >
      <motion.div
        style={{
          rotateX: isTouchDevice ? 0 : rotateX,
          rotateY: isTouchDevice ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          y: isHovered && !isTouchDevice ? -2 : 0,
          scale: isHovered && !isTouchDevice ? 1.01 : 1,
        }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full relative"
      >
        {/* Subtle hover edge ambient glow */}
        <div
          className="absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 pointer-events-none blur-sm z-0"
          style={{
            background: glowColor,
            opacity: isHovered && !isTouchDevice ? 0.35 : 0,
          }}
        />

        <div className="relative z-10 w-full h-full">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}
