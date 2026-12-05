import React, { useMemo } from 'react';
import * as THREE from 'three';
import SteamParticles from '../SteamParticles';

/**
 * Scene 5: Royal Dum Biryani Grand Finale
 * Scroll range: 0.80 -> 1.00
 * 1. Traditional sealed earthen clay handi (pot) over low embers
 * 2. Flour dough seal breaks; lid lifts with fragrant aromatic steam
 * 3. Dum layering revealed: Saffron & white long-grain basmati rice, marinated spiced cuts
 * 4. Caramelized onions (birista) and coriander leaves sprinkle from above
 * 5. Silver ladle lifts layered spoonful onto royal serving porcelain
 * 6. Camera pulls back for grand finale showcase of all 5 dishes
 */
export default function BiryaniScene({ scrollProgress = 0 }) {
  // Local progress [0, 1] within 0.80 to 1.00
  const localP = useMemo(() => {
    return Math.min(Math.max((scrollProgress - 0.8) / 0.2, 0), 1);
  }, [scrollProgress]);

  // Stage milestones
  const lidLift = Math.min(localP / 0.35, 1.0); // 0 -> 1 lid lifts
  const sprinkleGarnish = Math.min(Math.max((localP - 0.25) / 0.45, 0), 1); // 0 -> 1 onions fall
  const serveLadle = Math.min(Math.max((localP - 0.65) / 0.35, 0), 1); // 0 -> 1 ladle lifts & plates

  return (
    <group position={[1.8, 0.92, 0]}>
      {/* 1. Terracotta Clay Handi (Biryani Pot) */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.32, 28]} />
        <meshStandardMaterial
          color="#9A3412" // Earthen terracotta clay
          roughness={0.88}
          metalness={0.05}
        />
      </mesh>

      {/* Decorative Brass Neck Ring on Handi */}
      <mesh position={[0, 0.28, 0]}>
        <torusGeometry args={[0.305, 0.012, 8, 28]} />
        <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 2. Clay Lid with Broken Flour Dough Seal (Lifts Upward) */}
      <group
        position={[0, 0.33 + lidLift * 0.42, -lidLift * 0.12]}
        rotation={[-lidLift * 0.35, 0, 0]}
      >
        <mesh castShadow>
          <coneGeometry args={[0.31, 0.12, 28]} />
          <meshStandardMaterial color="#9A3412" roughness={0.88} />
        </mesh>
        {/* Clay Lid Knob */}
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshStandardMaterial color="#9A3412" roughness={0.88} />
        </mesh>
        {/* White Flour Dough Seal Fragments on Rim */}
        <mesh position={[0, -0.05, 0]}>
          <torusGeometry args={[0.31, 0.018, 6, 24]} />
          <meshStandardMaterial color="#FEF08A" roughness={0.95} />
        </mesh>
      </group>

      {/* 3. Layered Saffron Basmati Rice Volume inside Handi */}
      <group position={[0, 0.26, 0]}>
        {/* Base Rice Bed */}
        <mesh receiveShadow>
          <cylinderGeometry args={[0.29, 0.29, 0.04, 24]} />
          <meshStandardMaterial
            color="#FEF08A" // Fragrant saffron tinted basmati rice
            roughness={0.85}
          />
        </mesh>

        {/* Marinated Spiced Meat/Paneer Pieces Peeking out */}
        {[
          [0.08, 0.02, 0.06],
          [-0.1, 0.025, -0.05],
          [0.02, 0.02, -0.1]
        ].map(([gx, gy, gz], idx) => (
          <mesh key={idx} position={[gx, gy, gz]} castShadow>
            <dodecahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial color="#B45309" roughness={0.8} /> {/* Tender marinated spiced gravy cut */}
          </mesh>
        ))}

        {/* Caramelized Onions (Birista) & Green Mint Leaves (Falling and Settling) */}
        {sprinkleGarnish > 0 &&
          [
            [0.05, 0.025, 0.04, '#78350F'], // Deep fried brown onion
            [-0.08, 0.028, 0.08, '#16A34A'], // Fresh green mint leaf
            [0.12, 0.026, -0.06, '#78350F'],
            [-0.04, 0.028, -0.08, '#16A34A'],
            [0.02, 0.029, 0.12, '#78350F']
          ].map(([fx, fy, fz, color], idx) => (
            <mesh
              key={idx}
              position={[fx, fy + (1.0 - sprinkleGarnish) * 0.25, fz]}
              scale={[sprinkleGarnish, sprinkleGarnish, sprinkleGarnish]}
            >
              <boxGeometry args={[0.04, 0.006, 0.015]} />
              <meshStandardMaterial color={color} roughness={0.7} />
            </mesh>
          ))}
      </group>

      {/* 4. Silver Serving Ladle Lifting Layered Spoonful */}
      {serveLadle > 0.1 && (
        <group
          position={[
            0.15 + serveLadle * 0.25,
            0.28 + serveLadle * 0.18,
            0.05 + serveLadle * 0.15
          ]}
          rotation={[0.2, 0.3, -0.3]}
        >
          {/* Silver Handle */}
          <mesh position={[0.22, 0.08, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.44, 8]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Silver Spoon Bowl */}
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <sphereGeometry args={[0.08, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.15} side={THREE.DoubleSide} />
          </mesh>
          {/* Aromatic Rice on Ladle */}
          <mesh position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.065, 12, 10]} />
            <meshStandardMaterial color="#FEF08A" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 5. Plated Royal Porcelain Dish */}
      {serveLadle > 0.5 && (
        <group
          position={[0.42, 0.015, 0.2]}
          scale={[Math.min((serveLadle - 0.5) / 0.5, 1), 1, Math.min((serveLadle - 0.5) / 0.5, 1)]}
        >
          {/* Royal Oval Ceramic Dish */}
          <mesh position={[0, 0.01, 0]} receiveShadow>
            <cylinderGeometry args={[0.24, 0.22, 0.025, 24]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.15} />
          </mesh>
          {/* Gold Trim Rim on Porcelain */}
          <mesh position={[0, 0.022, 0]}>
            <torusGeometry args={[0.238, 0.006, 6, 24]} />
            <meshStandardMaterial color="#E7B96B" metalness={0.95} roughness={0.1} />
          </mesh>
          {/* Plated Biryani Portion */}
          <mesh position={[0, 0.035, 0]}>
            <sphereGeometry args={[0.14, 16, 12]} scale={[1, 0.45, 1]} />
            <meshStandardMaterial color="#FEF08A" roughness={0.8} />
          </mesh>
          {/* Garnish on Plated Biryani */}
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.05, 0.008, 0.02]} />
            <meshStandardMaterial color="#16A34A" roughness={0.6} />
          </mesh>
          {/* Onion Raita Katori */}
          <mesh position={[-0.14, 0.035, -0.08]}>
            <cylinderGeometry args={[0.045, 0.035, 0.035, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[-0.14, 0.048, -0.08]}>
            <cylinderGeometry args={[0.04, 0.04, 0.008, 16]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.4} /> {/* Creamy Raita */}
          </mesh>
        </group>
      )}

      {/* 6. Fragrant Aromatic Dum Steam Plumes */}
      <SteamParticles
        count={80}
        position={[0, 0.35, 0]}
        scale={1.2}
        intensity={lidLift > 0.1 ? 2.2 : 0.2}
      />
    </group>
  );
}
