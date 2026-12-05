import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createCoffeeCremaTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 7: Iconic South Indian Meter Filter Coffee
 * High-pour cascade from brass dabara to tumbler with frothy crema head & rising steam.
 * Duration: 4.5s
 */
export default function CoffeePourScene({ progress = 0 }) {
  const time = progress * 4.5;

  const cremaTexture = useMemo(() => createCoffeeCremaTexture(), []);

  // Dabara high pour animation (0.8s -> 3.2s)
  let dabaraX = 0;
  let dabaraY = 0.04;
  let dabaraRotZ = 0;
  let streamVisible = false;
  let streamScaleY = 0;
  let foamLevel = 0.06;

  if (time >= 0.8 && time < 3.2) {
    const elapsed = time - 0.8;
    const p = elapsed / 2.4; // 0 to 1
    // Dabara lifts high and tilts
    dabaraX = 0.16 + Math.sin(p * Math.PI) * 0.06;
    dabaraY = 0.1 + Math.sin(p * Math.PI) * 0.32;
    dabaraRotZ = -Math.sin(p * Math.PI) * 0.75; // tilts toward tumbler

    // Continuous liquid pour stream
    streamVisible = true;
    streamScaleY = Math.min(elapsed / 0.3, 1.0);

    // Crema / foam rises up in tumbler
    foamLevel = 0.06 + p * 0.085;
  } else if (time >= 3.2) {
    // Settled down
    dabaraX = 0;
    dabaraY = 0.04;
    dabaraRotZ = 0;
    streamVisible = false;
    foamLevel = 0.145; // full frothy head
  }

  return (
    <group position={[0, -0.06, 0]}>
      {/* 1. TRADITIONAL GLEAMING BRASS DABARA (SAUCER BASE) */}
      <group position={[0, dabaraY, 0]} rotation={[0, 0, dabaraRotZ]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.15, 0.07, 36]} />
          <meshStandardMaterial
            color="#EAB308"
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
        {/* Flared lip */}
        <mesh position={[0, 0.035, 0]}>
          <torusGeometry args={[0.218, 0.014, 14, 36]} />
          <meshStandardMaterial
            color="#F59E0B"
            metalness={0.94}
            roughness={0.16}
          />
        </mesh>
      </group>

      {/* 2. BRASS TUMBLER (TAPERED CUP) */}
      <group position={[-0.04, 0.06, 0]}>
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.11, 0.08, 0.16, 32]} />
          <meshStandardMaterial
            color="#EAB308"
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
        {/* Rolled lip on tumbler */}
        <mesh position={[0, 0.14, 0]}>
          <torusGeometry args={[0.108, 0.01, 12, 32]} />
          <meshStandardMaterial
            color="#F59E0B"
            metalness={0.94}
            roughness={0.16}
          />
        </mesh>

        {/* 3. VELVETY FROTHY COFFEE CREMA / NURAI IN TUMBLER */}
        <mesh position={[0, foamLevel, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.104, 32]} />
          <meshStandardMaterial
            map={cremaTexture}
            roughness={0.35}
            metalness={0.1}
          />
        </mesh>
        {/* Dome of rich coffee microfoam bubbles */}
        {time >= 2.0 && (
          <mesh position={[0, foamLevel + 0.008, 0]}>
            <sphereGeometry args={[0.098, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.3]} />
            <meshStandardMaterial
              map={cremaTexture}
              roughness={0.4}
              metalness={0.08}
            />
          </mesh>
        )}
      </group>

      {/* 4. HIGH-POUR LIQUID STREAM (METER KAAPI CASCADE) */}
      {streamVisible && (
        <group position={[dabaraX - 0.1, dabaraY + 0.01, 0]}>
          <mesh scale={[1, streamScaleY, 1]} position={[-0.05, -0.16, 0]}>
            <cylinderGeometry args={[0.012, 0.018, 0.34, 16]} />
            <meshStandardMaterial
              color="#5C381E"
              roughness={0.15}
              metalness={0.2}
              transparent
              opacity={0.92}
            />
          </mesh>
          {/* Frothy pour splash particles */}
          <mesh position={[-0.08, -0.32, 0]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshStandardMaterial
              color="#FDF2E9"
              roughness={0.3}
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>
      )}

      {/* 5. AROMATIC COFFEE STEAM RISING HIGH */}
      <SteamParticles position={[-0.04, 0.22, 0]} count={35} scale={0.7} intensity={1.1} />

      {/* 6. RAW CHICORY & ROASTED COFFEE BEANS SCATTERED ON MARBLE */}
      {[
        [0.22, 0.008, 0.16],
        [0.25, 0.008, 0.12],
        [0.21, 0.008, -0.14],
        [0.17, 0.008, -0.18],
        [-0.24, 0.008, 0.18]
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]} rotation={[0.2, (i * Math.PI) / 3, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshStandardMaterial color="#2E1B0E" roughness={0.4} metalness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
