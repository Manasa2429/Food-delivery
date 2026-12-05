import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createBurgerBunTexture,
  createPattyTexture,
  createCheeseTexture,
  createLettuceTexture,
  createWoodTableTexture
} from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 5: Gourmet Artisan Burger Stack
 * User requirement: "And it should be firstly burger... realistic 3D motion"
 * Sequential descending layer drops with physics impact and elastic squash/bounce.
 * Duration: 4.5s
 */
export default function BurgerStackScene({ progress = 0 }) {
  const time = progress * 4.5;

  const bunTexture = useMemo(() => createBurgerBunTexture(), []);
  const pattyTexture = useMemo(() => createPattyTexture(), []);
  const cheeseTexture = useMemo(() => createCheeseTexture(), []);
  const lettuceTexture = useMemo(() => createLettuceTexture(), []);
  const woodTexture = useMemo(() => createWoodTableTexture(), []);

  // Generic physics layer drop helper
  const calcLayerDrop = (startTime, targetY, dropDuration = 0.35) => {
    if (time < startTime) {
      return { y: 1.4, scaleY: 1, scaleXZ: 1, visible: false };
    }
    const elapsed = time - startTime;
    if (elapsed < dropDuration) {
      const p = elapsed / dropDuration;
      const y = 1.4 - Math.pow(p, 2) * (1.4 - targetY);
      return { y, scaleY: 1.12, scaleXZ: 0.94, visible: true };
    } else if (elapsed < dropDuration + 0.14) {
      // Squash
      const sqP = (elapsed - dropDuration) / 0.14;
      const sq = Math.sin(sqP * Math.PI) * 0.25;
      return { y: targetY - sq * 0.015, scaleY: 1.0 - sq, scaleXZ: 1.0 + sq * 0.45, visible: true };
    } else if (elapsed < dropDuration + 0.3) {
      // Micro bounce
      const bP = (elapsed - (dropDuration + 0.14)) / 0.16;
      const b = Math.sin(bP * Math.PI) * 0.06;
      return { y: targetY + b, scaleY: 1.0 + b * 0.3, scaleXZ: 1.0 - b * 0.15, visible: true };
    } else {
      return { y: targetY, scaleY: 1.0, scaleXZ: 1.0, visible: true };
    }
  };

  // Stack layer targets and drop start times
  const bottomBun = calcLayerDrop(0.1, 0.035, 0.4);
  const lettuce = calcLayerDrop(0.7, 0.065, 0.35);
  const patty = calcLayerDrop(1.3, 0.105, 0.38);
  const cheese = calcLayerDrop(1.9, 0.142, 0.32);
  const tomato = calcLayerDrop(2.4, 0.168, 0.3);
  const topBun = calcLayerDrop(2.9, 0.22, 0.42);

  // Stack compression reaction when the top bun hits (at t ~ 3.32s)
  let stackCompression = 1.0;
  if (time >= 3.32 && time < 3.75) {
    const p = (time - 3.32) / 0.43;
    stackCompression = 1.0 - Math.sin(p * Math.PI) * 0.08;
  }

  return (
    <group position={[0, -0.06, 0]}>
      {/* 1. ARTISAN TEAKWOOD CUTTING BOARD */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.55, 0.024, 0.46]} />
          <meshStandardMaterial map={woodTexture} roughness={0.45} metalness={0.08} />
        </mesh>
        {/* Brass edge inlays */}
        <mesh position={[0, 0.012, 0.225]}>
          <boxGeometry args={[0.54, 0.005, 0.008]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.012, -0.225]}>
          <boxGeometry args={[0.54, 0.005, 0.008]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* 2. THE BURGER STACK */}
      <group scale={[1, stackCompression, 1]}>
        {/* Layer 1: Bottom Brioche Bun */}
        {bottomBun.visible && (
          <group
            position={[0, bottomBun.y, 0]}
            scale={[bottomBun.scaleXZ, bottomBun.scaleY, bottomBun.scaleXZ]}
          >
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.18, 0.17, 0.045, 32]} />
              <meshStandardMaterial
                map={bunTexture}
                roughness={0.55}
                metalness={0.05}
              />
            </mesh>
          </group>
        )}

        {/* Layer 2: Fresh Crisp Green Lettuce */}
        {lettuce.visible && (
          <group
            position={[0, lettuce.y, 0]}
            scale={[lettuce.scaleXZ, lettuce.scaleY, lettuce.scaleXZ]}
          >
            <mesh castShadow receiveShadow rotation={[-Math.PI / 2, 0, 0.4]}>
              <planeGeometry args={[0.39, 0.39, 8, 8]} />
              <meshStandardMaterial
                map={lettuceTexture}
                roughness={0.4}
                metalness={0.05}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        )}

        {/* Layer 3: Flame-Grilled Patty */}
        {patty.visible && (
          <group
            position={[0, patty.y, 0]}
            scale={[patty.scaleXZ, patty.scaleY, patty.scaleXZ]}
          >
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.185, 0.185, 0.05, 32]} />
              <meshStandardMaterial
                map={pattyTexture}
                roughness={0.68}
                metalness={0.12}
              />
            </mesh>
            {/* Steam from hot grilled patty */}
            <SteamParticles position={[0, 0.03, 0]} count={20} scale={0.5} intensity={0.8} />
          </group>
        )}

        {/* Layer 4: Molten Cheddar Cheese Square with Draped Corners */}
        {cheese.visible && (
          <group
            position={[0, cheese.y, 0]}
            scale={[cheese.scaleXZ, cheese.scaleY, cheese.scaleXZ]}
            rotation={[0, 0.4, 0]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.27, 0.012, 0.27]} />
              <meshStandardMaterial
                map={cheeseTexture}
                roughness={0.3}
                metalness={0.15}
              />
            </mesh>
            {/* Draped melted corner drips */}
            <mesh position={[0.13, -0.015, 0.13]} rotation={[0.4, 0, -0.4]}>
              <coneGeometry args={[0.02, 0.035, 8]} />
              <meshStandardMaterial color="#FFA800" roughness={0.3} />
            </mesh>
            <mesh position={[-0.13, -0.015, -0.13]} rotation={[-0.4, 0, 0.4]}>
              <coneGeometry args={[0.02, 0.035, 8]} />
              <meshStandardMaterial color="#FFA800" roughness={0.3} />
            </mesh>
          </group>
        )}

        {/* Layer 5: Juicy Red Tomato Slices */}
        {tomato.visible && (
          <group
            position={[0, tomato.y, 0]}
            scale={[tomato.scaleXZ, tomato.scaleY, tomato.scaleXZ]}
          >
            <mesh position={[-0.07, 0, 0.03]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.016, 20]} />
              <meshStandardMaterial color="#DC2626" roughness={0.35} metalness={0.1} />
            </mesh>
            <mesh position={[0.07, 0.005, -0.03]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.016, 20]} />
              <meshStandardMaterial color="#DC2626" roughness={0.35} metalness={0.1} />
            </mesh>
          </group>
        )}

        {/* Layer 6: Crown Brioche Bun with Sesame Seeds */}
        {topBun.visible && (
          <group
            position={[0, topBun.y, 0]}
            scale={[topBun.scaleXZ, topBun.scaleY, topBun.scaleXZ]}
          >
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.185, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
              <meshStandardMaterial
                map={bunTexture}
                roughness={0.45}
                metalness={0.08}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* 3. SCATTERED SESAME SEEDS & KNIFE ON CUTTING BOARD */}
      <group position={[0.22, 0.018, 0.12]} rotation={[0, -0.3, 0]}>
        {/* Chef steak knife */}
        <mesh castShadow>
          <boxGeometry args={[0.02, 0.004, 0.28]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.96} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <boxGeometry args={[0.025, 0.018, 0.1]} />
          <meshStandardMaterial color="#1C1917" roughness={0.7} />
        </mesh>
      </group>

      {/* Tiny toasted sesame seeds on cutting board */}
      {[
        [-0.18, 0.013, 0.14],
        [-0.15, 0.013, 0.17],
        [0.17, 0.013, -0.15],
        [0.21, 0.013, -0.12],
        [-0.19, 0.013, -0.11]
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.004, 6, 6]} />
          <meshStandardMaterial color="#FDFBF7" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
