import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBurgerBunTexture,
  createPattyTexture,
  createCheeseTexture,
  createLettuceTexture
} from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Photorealistic 3D Artisan Burger Scene
 * Features multi-layer 3D culinary assembly:
 * - Top Brioche Bun with baked gloss & sesame seeds
 * - Juicy Crimson Tomato slices
 * - Melted Molten Cheddar with draped corners
 * - Flame-Grilled Patty with dark char marks & sizzling sheen
 * - Crisp Ruffled Iceberg Lettuce
 * - Bottom Toasted Brioche Bun
 * - Sizzling grill embers and rising steam
 */
export default function BurgerScene3D({ cycleProgress = 0, isHovered = false }) {
  const groupRef = useRef();
  const topBunRef = useRef();
  const tomatoRef = useRef();
  const cheeseRef = useRef();
  const pattyRef = useRef();
  const lettuceRef = useRef();
  const bottomBunRef = useRef();

  // Create procedural PBR textures
  const bunTexture = useMemo(() => createBurgerBunTexture(), []);
  const pattyTexture = useMemo(() => createPattyTexture(), []);
  const cheeseTexture = useMemo(() => createCheeseTexture(), []);
  const lettuceTexture = useMemo(() => createLettuceTexture(), []);

  // Assembly motion: In the first 25% of cycle (or loop), layers assemble from exploded view into compressed stack
  // Smoothly dampens into compact assembled burger
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      // Gentle continuous 3D rotation & floating bob
      groupRef.current.rotation.y = t * 0.35;
      groupRef.current.position.y = Math.sin(t * 1.5) * 0.035;
    }

    // Assembly interpolation based on cycleProgress (0.0 -> 0.3: assemble; 0.3 -> 0.85: floating showcase; 0.85 -> 1.0: chef presentation zoom)
    const assembleP = Math.min(cycleProgress / 0.25, 1.0);
    // Exploded offset factor (1.0 = exploded, 0.0 = fully assembled)
    const explode = Math.max(0, 1.0 - assembleP);

    if (topBunRef.current) {
      topBunRef.current.position.y = 0.32 + explode * 0.45;
      topBunRef.current.rotation.y = explode * 0.4;
    }
    if (tomatoRef.current) {
      tomatoRef.current.position.y = 0.2 + explode * 0.32;
    }
    if (cheeseRef.current) {
      cheeseRef.current.position.y = 0.12 + explode * 0.22;
    }
    if (pattyRef.current) {
      pattyRef.current.position.y = 0.04 + explode * 0.12;
    }
    if (lettuceRef.current) {
      lettuceRef.current.position.y = -0.06 - explode * 0.08;
    }
    if (bottomBunRef.current) {
      bottomBunRef.current.position.y = -0.16 - explode * 0.22;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={[1.2, 1.2, 1.2]}>
      {/* 1. TOP BRIOCHE BUN (Golden Glazed Dome with Sesame Seeds) */}
      <group ref={topBunRef} position={[0, 0.32, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.42, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2.05]} />
          <meshStandardMaterial
            map={bunTexture}
            roughness={0.4}
            metalness={0.08}
            bumpMap={bunTexture}
            bumpScale={0.02}
          />
        </mesh>
        {/* Soft underside flat crumb of top bun */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.418, 32]} />
          <meshStandardMaterial color="#FDE68A" roughness={0.7} />
        </mesh>
      </group>

      {/* 2. CRIMSON JUICY TOMATO SLICES (2 Overlapping slices) */}
      <group ref={tomatoRef} position={[0, 0.2, 0]}>
        {[-0.12, 0.12].map((xOffset, idx) => (
          <group key={idx} position={[xOffset, 0, idx * 0.04]} rotation={[0.08 * (idx === 0 ? 1 : -1), 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.22, 0.22, 0.035, 24]} />
              <meshStandardMaterial
                color="#DC2626"
                roughness={0.15}
                metalness={0.1}
                transparent
                opacity={0.96}
              />
            </mesh>
            {/* Tomato inner core seed ring */}
            <mesh position={[0, 0.019, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.06, 0.18, 16]} />
              <meshBasicMaterial color="#991B1B" />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. MOLTEN MELTED CHEDDAR CHEESE (Draped corners over patty) */}
      <group ref={cheeseRef} position={[0, 0.12, 0]}>
        {/* Main cheese sheet */}
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]} castShadow>
          <planeGeometry args={[0.62, 0.62, 8, 8]} />
          <meshStandardMaterial
            map={cheeseTexture}
            color="#F59E0B"
            roughness={0.25}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* 4 Melted dripping cheese corners */}
        {[
          [0.26, -0.06, 0],
          [-0.26, -0.06, 0],
          [0, -0.06, 0.26],
          [0, -0.06, -0.26]
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]} rotation={[0.3, 0, 0]}>
            <coneGeometry args={[0.07, 0.12, 8]} />
            <meshStandardMaterial color="#D97706" roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* 4. FLAME-GRILLED THICK PATTY (Blackened grill marks & juicy caramelized crust) */}
      <group ref={pattyRef} position={[0, 0.04, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.14, 32]} />
          <meshStandardMaterial
            map={pattyTexture}
            color="#451A03"
            roughness={0.5}
            metalness={0.15}
            bumpMap={pattyTexture}
            bumpScale={0.03}
          />
        </mesh>
      </group>

      {/* 5. CRISP CRINKLED ICEBERG LETTUCE (Wavy ruffled leaf) */}
      <group ref={lettuceRef} position={[0, -0.06, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.48, 24]} />
          <meshStandardMaterial
            map={lettuceTexture}
            roughness={0.5}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Ruffled outer rim rings */}
        {[0.42, 0.46].map((rad, i) => (
          <mesh key={i} position={[0, Math.sin(i) * 0.02, 0]} rotation={[-Math.PI / 2, 0, i * 0.5]}>
            <torusGeometry args={[rad, 0.025, 8, 24]} />
            <meshStandardMaterial color="#65A30D" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* 6. BOTTOM TOASTED BRIOCHE BUN (Golden flat base) */}
      <group ref={bottomBunRef} position={[0, -0.16, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.41, 0.39, 0.12, 32]} />
          <meshStandardMaterial
            map={bunTexture}
            color="#C67128"
            roughness={0.5}
            metalness={0.05}
          />
        </mesh>
      </group>

      {/* 7. GRILL FLAME SIZZLE BASE & EMBERS */}
      <group position={[0, -0.4, 0]}>
        {/* Cast iron grill grate ring */}
        <mesh position={[0, 0, 0]} receiveShadow>
          <cylinderGeometry args={[0.56, 0.58, 0.04, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.88} roughness={0.3} />
        </mesh>

        {/* Glowing grill ember light underneath */}
        <pointLight position={[0, 0.05, 0]} color="#F36B38" intensity={2.4} distance={2.5} />

        {/* Soft rising steam/smoke particles */}
        <SteamParticles count={40} position={[0, 0.1, 0]} scale={0.7} intensity={1.2} />
      </group>
    </group>
  );
}
