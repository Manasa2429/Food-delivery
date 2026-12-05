import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * ParallaxWrapper
 * Decoupled Layer 2 mouse interaction: Applies subtle angular tilt and positional shift
 * to the 3D scene based on mouse movement, smoothed with exponential dampening.
 * Does not conflict with the primary scroll-scrubbed timeline.
 */
export default function ParallaxWrapper({ children }) {
  const groupRef = useRef();
  const mouseCoords = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Normalized mouse coordinates: -1.0 -> +1.0
      mouseCoords.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseCoords.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;

    // Subtle parallax tilt (max 3 degrees)
    const targetRotY = mouseCoords.current.x * 0.045;
    const targetRotX = -mouseCoords.current.y * 0.035;

    // Subtle parallax lateral shift
    const targetPosX = mouseCoords.current.x * 0.06;
    const targetPosY = mouseCoords.current.y * 0.04;

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotY,
      4,
      0.016
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotX,
      4,
      0.016
    );

    groupRef.current.position.x = THREE.MathUtils.damp(
      groupRef.current.position.x,
      targetPosX,
      4,
      0.016
    );
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      targetPosY,
      4,
      0.016
    );
  });

  return <group ref={groupRef}>{children}</group>;
}
