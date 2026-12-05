import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import SteamParticles from '../SteamParticles';

/**
 * FloatingDishPlatter:
 * Renders a photorealistic floating 3D dining plate displaying the real food image.
 * Features:
 * - Luxury porcelain cylinder body with beveled gold/brass outer rim
 * - Texture-mapped circular food photography surface with specular gloss
 * - Continuous independent vertical floating bobbing & gentle 3D tilt
 * - Ground shadow projected on the dining table below
 * - Volumetric steam rising when dish is active in the front spotlight
 */
export default function FloatingDishPlatter({
  image,
  name,
  angle,
  radius = 0.78,
  isActive = false,
  dishIndex = 0
}) {
  const groupRef = useRef();
  const platterRef = useRef();
  const [texture, setTexture] = useState(null);

  // Load food image as Three.js texture with CORS
  useEffect(() => {
    let isMounted = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    loader.load(
      image,
      (tex) => {
        if (!isMounted) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        setTexture(tex);
      },
      undefined,
      () => {
        // Fallback gracefully if image fails to load
        console.warn('Fallback texture for dish:', name);
      }
    );

    return () => {
      isMounted = false;
    };
  }, [image, name]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (platterRef.current) {
      // Independent gentle zero-gravity floating bob
      const bobOffset = Math.sin(t * 2.0 + dishIndex * 1.2) * 0.035;
      const targetY = isActive ? 0.08 + bobOffset : 0.03 + bobOffset * 0.6;
      platterRef.current.position.y = THREE.MathUtils.damp(
        platterRef.current.position.y,
        targetY,
        5,
        0.016
      );

      // Gentle organic 3D angular tilt
      platterRef.current.rotation.x = Math.sin(t * 1.4 + dishIndex) * 0.04;
      platterRef.current.rotation.z = Math.cos(t * 1.4 + dishIndex) * 0.04;

      // Active dish scale emphasis
      const targetScale = isActive ? 1.15 : 0.95;
      platterRef.current.scale.setScalar(
        THREE.MathUtils.damp(platterRef.current.scale.x, targetScale, 5, 0.016)
      );
    }
  });

  return (
    <group
      position={[Math.sin(angle) * radius, 0.03, Math.cos(angle) * radius]}
      rotation={[0, -angle, 0]}
    >
      <group ref={platterRef}>
        {/* 1. LUXURY PORCELAIN DISH PLATTER BODY */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.3, 0.038, 36]} />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.15}
            metalness={0.08}
            envMapIntensity={1.2}
          />
        </mesh>

        {/* 2. BEVELED GOLD / BRASS OUTER PERIMETER RIM */}
        <mesh position={[0, 0.016, 0]}>
          <torusGeometry args={[0.335, 0.012, 12, 36]} />
          <meshStandardMaterial
            color="#E7B96B" // Muted Luxury Gold Rim
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>

        {/* 3. PHOTOREALISTIC FOOD PHOTOGRAPHY SURFACE */}
        <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.32, 36]} />
          <meshStandardMaterial
            map={texture}
            color={texture ? '#FFFFFF' : '#D97706'}
            roughness={0.35}
            metalness={0.04}
          />
        </mesh>

        {/* 4. GROUND DROP SHADOW ON THE DINING TABLE BELOW */}
        <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.34, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.32} depthWrite={false} />
        </mesh>

        {/* 5. VOLUMETRIC STEAM RISING FROM HOT FOOD (Active dish) */}
        {isActive && (
          <SteamParticles
            count={35}
            position={[0, 0.12, 0]}
            scale={0.55}
            intensity={1.4}
          />
        )}
      </group>
    </group>
  );
}
