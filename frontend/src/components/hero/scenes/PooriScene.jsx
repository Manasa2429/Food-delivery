import React, { useMemo } from 'react';
import * as THREE from 'three';
import SteamParticles from '../SteamParticles';

/**
 * Scene 3: The Golden Puffed Poori
 * Scroll range: 0.40 -> 0.60
 * 1. Deep cast-iron frying kadai filled with hot golden oil
 * 2. Flat rolled wheat dough disc slides into oil
 * 3. Dynamic inflation morph: expands from flat disc into golden spherical balloon
 * 4. Oil sizzle particles erupt around edges
 * 5. Perforated brass skimmer (jhara) lifts poori; plated beside potato saagu
 */
export default function PooriScene({ scrollProgress = 0 }) {
  // Local progress [0, 1] within 0.40 to 0.60
  const localP = useMemo(() => {
    return Math.min(Math.max((scrollProgress - 0.4) / 0.2, 0), 1);
  }, [scrollProgress]);

  // Stage milestones
  const slideIntoOil = Math.min(localP / 0.3, 1.0); // 0 -> 1 disc drops into kadai
  const puffProgress = Math.min(Math.max((localP - 0.25) / 0.45, 0), 1); // 0 -> 1 expands into sphere
  const liftProgress = Math.min(Math.max((localP - 0.7) / 0.3, 0), 1); // 0 -> 1 jhara lifts out

  // Color changes from raw pale dough to rich golden fry
  const pooriColor = useMemo(() => {
    const rawColor = new THREE.Color('#FEF08A'); // Pale yellow wheat dough
    const friedColor = new THREE.Color('#D97706'); // Deep golden roasted poori
    return rawColor.clone().lerp(friedColor, puffProgress);
  }, [puffProgress]);

  return (
    <group position={[0, 0.92, 0]}>
      {/* 1. Deep Cast-Iron Frying Kadai (Wok) */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <sphereGeometry args={[0.34, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial
          color="#1E293B" // Blackened cast iron
          metalness={0.8}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Kadai Brass Loop Handles */}
      {[-0.34, 0.34].map((x, i) => (
        <mesh key={i} position={[x, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.04, 0.009, 8, 16]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}

      {/* Shimmering Hot Golden Oil Surface */}
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.31, 24]} />
        <meshStandardMaterial
          color="#F59E0B" // Shimmering golden groundnut oil
          roughness={0.1}
          metalness={0.3}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* 2. Poori Mesh (Puffs from flat sheet to hollow inflated balloon) */}
      <group
        position={[
          liftProgress > 0 ? liftProgress * 0.4 : 0,
          0.1 + (1.0 - slideIntoOil) * 0.2 + (puffProgress * 0.05) + (liftProgress * 0.18),
          liftProgress > 0 ? liftProgress * 0.2 : 0
        ]}
        scale={[
          1.0 + puffProgress * 0.15,
          0.08 + puffProgress * 0.92, // Flattish -> Fully puffed balloon
          1.0 + puffProgress * 0.15
        ]}
      >
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.16, 24, 16]} />
          <meshStandardMaterial
            color={pooriColor}
            roughness={0.65}
            metalness={0.08}
          />
        </mesh>
      </group>

      {/* 3. Brass Perforated Skimmer (Jhara) Lifting the Poori */}
      {liftProgress > 0.1 && (
        <group
          position={[
            liftProgress * 0.4 - 0.05,
            0.05 + liftProgress * 0.22,
            liftProgress * 0.2
          ]}
          rotation={[0.3, 0, -0.4]}
        >
          {/* Handle */}
          <mesh position={[0.25, 0.1, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.5, 8]} />
            <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Perforated Disc Scoop */}
          <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.18, 20]} />
            <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* 4. Plated Presentation with Potato Saagu Curry Bowl */}
      {liftProgress > 0.6 && (
        <group
          position={[0.42, 0.015, 0.2]}
          scale={[Math.min((liftProgress - 0.6) / 0.4, 1), 1, Math.min((liftProgress - 0.6) / 0.4, 1)]}
        >
          {/* Ceramic Serving Plate */}
          <mesh position={[0, 0.01, 0]} receiveShadow>
            <cylinderGeometry args={[0.22, 0.2, 0.02, 24]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          {/* Homestyle Spiced Potato Saagu Bowl */}
          <mesh position={[0.1, 0.035, -0.06]}>
            <cylinderGeometry args={[0.06, 0.05, 0.035, 16]} />
            <meshStandardMaterial color="#B45309" roughness={0.7} /> {/* Rich turmeric potato curry */}
          </mesh>
          <mesh position={[0.1, 0.025, -0.06]}>
            <cylinderGeometry args={[0.065, 0.055, 0.03, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* 5. Hot Frying Oil Sizzle & Steam */}
      <SteamParticles
        count={55}
        position={[0, 0.15, 0]}
        scale={0.9}
        intensity={localP > 0.2 && localP < 0.95 ? 1.6 : 0.2}
      />
    </group>
  );
}
