import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createBiryaniTexture,
  createBurgerBunTexture,
  createPattyTexture,
  createCheeseTexture,
  createLettuceTexture
} from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * 4 Iconic Non-Vegetarian Dishes arranged on the Turntable:
 * - Angle 0 rad (0°): Meghana Royal Chicken Dum Biryani in Terracotta Handi
 * - Angle PI/2 rad (90°): Truffles Artisan Smokehouse Cheese Burger
 * - Angle PI rad (180°): Crispy Andhra Chicken 65 with Curry Leaves
 * - Angle 3*PI/2 rad (270°): Smoky Charcoal Grilled Meat Kebabs
 * Radius from center of table: 0.76
 */
export default function NonVegDishes3D({ activeIndex = 0 }) {
  const biryaniTexture = useMemo(() => createBiryaniTexture(), []);
  const bunTexture = useMemo(() => createBurgerBunTexture(), []);
  const pattyTexture = useMemo(() => createPattyTexture(), []);
  const cheeseTexture = useMemo(() => createCheeseTexture(), []);
  const lettuceTexture = useMemo(() => createLettuceTexture(), []);

  const RADIUS = 0.76;

  return (
    <group>
      {/* ========================================================
          DISH 0 (Angle 0° - Front): ROYAL CHICKEN DUM BIRYANI
         ======================================================== */}
      <group position={[Math.sin(0) * RADIUS, 0.04, Math.cos(0) * RADIUS]} rotation={[0, 0, 0]}>
        {/* Terracotta Clay Handi (Biryani Pot) */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.16, 0.15, 28]} />
          <meshStandardMaterial color="#9A3412" roughness={0.85} metalness={0.05} />
        </mesh>
        {/* Handi Brass Neck Trim */}
        <mesh position={[0, 0.14, 0]}>
          <torusGeometry args={[0.205, 0.009, 8, 28]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Saffron Basmati Rice Bed */}
        <mesh position={[0, 0.15, 0]} receiveShadow>
          <cylinderGeometry args={[0.19, 0.19, 0.02, 24]} />
          <meshStandardMaterial
            map={biryaniTexture}
            color="#FEF08A"
            roughness={0.7}
            bumpMap={biryaniTexture}
            bumpScale={0.02}
          />
        </mesh>

        {/* Spiced Marinated Meat Cuts Peeking Out */}
        {[
          [0.06, 0.165, 0.04],
          [-0.07, 0.168, -0.05],
          [0.01, 0.166, -0.08]
        ].map(([mx, my, mz], idx) => (
          <mesh key={idx} position={[mx, my, mz]} castShadow>
            <dodecahedronGeometry args={[0.038, 0]} />
            <meshStandardMaterial color="#78350F" roughness={0.8} />
          </mesh>
        ))}

        {/* Golden Boiled Egg Half */}
        <mesh position={[-0.05, 0.175, 0.06]} rotation={[0.4, 0.3, 0]} castShadow>
          <sphereGeometry args={[0.035, 16, 16]} />
          <meshStandardMaterial color="#FEFCE8" roughness={0.3} />
        </mesh>

        {/* Silver Ladle Resting Beside Handi */}
        <mesh position={[0.22, 0.05, 0]} rotation={[0.2, 0, -0.4]}>
          <cylinderGeometry args={[0.006, 0.006, 0.3, 8]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Active Steam */}
        {activeIndex === 0 && (
          <SteamParticles count={35} position={[0, 0.22, 0]} scale={0.7} intensity={1.5} />
        )}
      </group>

      {/* ========================================================
          DISH 1 (Angle 90° - Right): ARTISAN SMOKEHOUSE BURGER
         ======================================================== */}
      <group
        position={[Math.sin(Math.PI / 2) * RADIUS, 0.04, Math.cos(Math.PI / 2) * RADIUS]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        {/* Wooden Board / Plate */}
        <mesh position={[0, 0.01, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.24, 0.22, 0.02, 28]} />
          <meshStandardMaterial color="#3B1B09" roughness={0.7} />
        </mesh>

        {/* Assembled 3D Burger */}
        <group position={[0, 0.03, 0]} scale={[0.62, 0.62, 0.62]}>
          {/* Bottom Bun */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.34, 0.1, 24]} />
            <meshStandardMaterial map={bunTexture} color="#C67128" roughness={0.5} />
          </mesh>

          {/* Crisp Lettuce */}
          <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.42, 20]} />
            <meshStandardMaterial map={lettuceTexture} roughness={0.5} side={THREE.DoubleSide} />
          </mesh>

          {/* Grilled Patty */}
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.12, 24]} />
            <meshStandardMaterial map={pattyTexture} color="#451A03" roughness={0.5} />
          </mesh>

          {/* Melted Cheddar */}
          <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <planeGeometry args={[0.55, 0.55]} />
            <meshStandardMaterial map={cheeseTexture} color="#F59E0B" roughness={0.25} side={THREE.DoubleSide} />
          </mesh>

          {/* Crimson Tomato */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 20]} />
            <meshStandardMaterial color="#DC2626" roughness={0.2} />
          </mesh>

          {/* Top Bun with Sesame Seeds */}
          <mesh position={[0, 0.42, 0]} castShadow>
            <sphereGeometry args={[0.38, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2.05]} />
            <meshStandardMaterial map={bunTexture} roughness={0.4} bumpMap={bunTexture} bumpScale={0.02} />
          </mesh>
        </group>

        {/* Active Steam */}
        {activeIndex === 1 && (
          <SteamParticles count={25} position={[0, 0.14, 0]} scale={0.5} intensity={1.2} />
        )}
      </group>

      {/* ========================================================
          DISH 2 (Angle 180° - Back): CRISPY ANDHRA CHICKEN 65
         ======================================================== */}
      <group
        position={[Math.sin(Math.PI) * RADIUS, 0.04, Math.cos(Math.PI) * RADIUS]}
        rotation={[0, -Math.PI, 0]}
      >
        {/* White Ceramic Platter */}
        <mesh position={[0, 0.01, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.02, 28]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>

        {/* Mound of Fiery Red Crispy Spiced Chicken Bites */}
        {[
          [0, 0.05, 0],
          [0.06, 0.045, 0.05],
          [-0.07, 0.048, 0.04],
          [0.05, 0.052, -0.06],
          [-0.06, 0.046, -0.05],
          [0.01, 0.085, 0.01],
          [-0.04, 0.082, 0.03],
          [0.04, 0.084, -0.02]
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]} castShadow>
            <dodecahedronGeometry args={[0.038, 0]} />
            <meshStandardMaterial color="#B91C1C" roughness={0.65} metalness={0.1} /> {/* Fiery Andhra Red */}
          </mesh>
        ))}

        {/* Fried Green Curry Leaves & Green Chili Garnish */}
        {[
          [0.02, 0.11, 0.01, '#15803D'],
          [-0.03, 0.105, -0.02, '#15803D'],
          [0.08, 0.04, 0.08, '#16A34A']
        ].map(([lx, ly, lz, col], idx) => (
          <mesh key={idx} position={[lx, ly, lz]} rotation={[0.3, 0.4, 0]}>
            <planeGeometry args={[0.04, 0.02]} />
            <meshStandardMaterial color={col} roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Fresh Yellow Lemon Wedge on Side */}
        <mesh position={[-0.14, 0.025, 0.08]} rotation={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 8, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#FACC15" roughness={0.3} />
        </mesh>

        {/* Active Steam */}
        {activeIndex === 2 && (
          <SteamParticles count={25} position={[0, 0.12, 0]} scale={0.5} intensity={1.2} />
        )}
      </group>

      {/* ========================================================
          DISH 3 (Angle 270° - Left): SMOKY CHARCOAL GRILLED KEBABS
         ======================================================== */}
      <group
        position={[Math.sin((3 * Math.PI) / 2) * RADIUS, 0.04, Math.cos((3 * Math.PI) / 2) * RADIUS]}
        rotation={[0, Math.PI / 2, 0]}
      >
        {/* Cast Iron Sizzler Platter with Teakwood Underliner */}
        <mesh position={[0, 0.008, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.42, 0.016, 0.28]} />
          <meshStandardMaterial color="#3B1B09" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.022, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.38, 0.014, 0.24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.9} roughness={0.3} />
        </mesh>

        {/* 2 Sizzling Charcoal Grilled Skewers */}
        {[-0.05, 0.05].map((zPos, sIdx) => (
          <group key={sIdx} position={[0, 0.045, zPos]}>
            {/* Stainless Steel Skewer Pin */}
            <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.004, 0.004, 0.36, 8]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.95} />
            </mesh>

            {/* Alternating Charred Kebab Cubes & Bell Peppers */}
            {[-0.12, -0.06, 0.0, 0.06, 0.12].map((xPos, kIdx) => {
              const isPepper = kIdx % 2 === 1;
              return (
                <mesh key={kIdx} position={[xPos, 0, 0]} castShadow>
                  {isPepper ? (
                    <boxGeometry args={[0.025, 0.04, 0.04]} />
                  ) : (
                    <dodecahedronGeometry args={[0.028, 0]} />
                  )}
                  <meshStandardMaterial
                    color={isPepper ? (kIdx === 1 ? '#EF4444' : '#22C55E') : '#78350F'}
                    roughness={0.7}
                  />
                </mesh>
              );
            })}
          </group>
        ))}

        {/* Charred Onions & Lemon Wedge */}
        <mesh position={[0.12, 0.038, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.015, 8]} />
          <meshStandardMaterial color="#FACC15" roughness={0.3} />
        </mesh>

        {/* Active Steam / Sizzle */}
        {activeIndex === 3 && (
          <SteamParticles count={30} position={[0, 0.08, 0]} scale={0.5} intensity={1.3} />
        )}
      </group>
    </group>
  );
}
