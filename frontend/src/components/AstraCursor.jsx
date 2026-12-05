import React, { useEffect, useState, useRef } from 'react';

const AstraCursor = () => {
  const [visible, setVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  const dotRef = useRef({ x: -100, y: -100 });
  const ringRef = useRef({ x: -100, y: -100 });
  const ringDom = useRef(null);
  const dotDom = useRef(null);
  const requestRef = useRef();

  useEffect(() => {
    // Only enable on desktop pointer devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const handleMouseMove = (e) => {
      dotRef.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);

      // Check if hovering over clickable element safely
      try {
        const target = e.target;
        const isClickable =
          target &&
          typeof target.closest === 'function' &&
          (target.closest('button') ||
            target.closest('a') ||
            target.closest('input') ||
            target.closest('select') ||
            target.closest('[role="button"]') ||
            target.classList?.contains?.('cursor-pointer'));

        setIsHovering(!!isClickable);
      } catch {
        setIsHovering(false);
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    const animate = () => {
      // Lerp smooth lag for the outer ring
      ringRef.current.x += (dotRef.current.x - ringRef.current.x) * 0.2;
      ringRef.current.y += (dotRef.current.y - ringRef.current.y) * 0.2;

      if (ringDom.current) {
        ringDom.current.style.transform = `translate3d(${ringRef.current.x}px, ${ringRef.current.y}px, 0) translate(-50%, -50%) scale(${
          isClicking ? 0.85 : isHovering ? 1.6 : 1
        })`;
      }

      if (dotDom.current) {
        dotDom.current.style.transform = `translate3d(${dotRef.current.x}px, ${dotRef.current.y}px, 0) translate(-50%, -50%) scale(${
          isClicking ? 0.7 : 1
        })`;
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(requestRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [visible, isHovering, isClicking]);

  if (!visible) return null;

  return (
    <>
      {/* Outer fluid trailing halo ring */}
      <div
        ref={ringDom}
        className={`fixed top-0 left-0 pointer-events-none z-[9999] rounded-full transition-[opacity,border-color,background-color] duration-200 ${
          isHovering
            ? 'w-11 h-11 border-2 border-brand-500 bg-brand-500/15 backdrop-blur-xs'
            : 'w-8 h-8 border border-brand-400/60 bg-transparent'
        }`}
      />

      {/* Center glowing focal point */}
      <div
        ref={dotDom}
        className="fixed top-0 left-0 pointer-events-none z-[10000] w-2 h-2 rounded-full bg-brand-500 shadow-sm shadow-brand-500"
      />
    </>
  );
};

export default AstraCursor;
