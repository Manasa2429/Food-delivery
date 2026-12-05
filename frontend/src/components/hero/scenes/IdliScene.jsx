import React, { useMemo } from 'react';
import * as THREE from 'three';
import SteamParticles from '../SteamParticles';

/**
 * Scene 2: Steaming Hot Soft Idlis
 * Scroll range: 0.20 -> 0.40
 * 1. Traditional stainless-steel idli steamer
 * 2. Conical lid unlatches and lifts with dense rising steam
 * 3. Perforated steaming tier lifts to reveal 4 pillowy white idlis
 * 4. Two idlis placed on fresh banana leaf plate
 * 5. Coconut chutney & hot sambar bowls served alongside
 */
export default function IdliScene({ scrollProgress = 0 }) {
  // Local progress [0, 1] within 0.20 to 0.40
  const localP = useMemo(() => {
    return Math.min(Math.max((scrollProgress - 0.2) / 0.2, 0), 1);
  }, [scrollProgress]);

  // Stage milestones
  const lidLift = Math.min(localP / 0.4, 1.0); // 0 -> 1 during first 40%
  const trayLift = Math.min(Math.max((localP - 0.3) / 0.4, 0), 1); // 0 -> 1 during 30% -> 70%
  const serveProgress = Math.min(Math.max((localP - 0.65) / 0.35, 0), 1); // 0 -> 1 during 65% -> 100%

  return (
    <group position={[-0.9, 0.92, 0]}>
      {/* 1. Traditional Commercial Stainless-Steel Steamer Pot */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.3, 0.28, 0.32, 28]} />
        <meshStandardMaterial
          color="#CBD5E1" // Gleaming stainless steel
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>

      {/* Steamer Side Loop Handles */}
      {[-0.32, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.045, 0.009, 8, 16]} />
          <meshStandardMaterial color="#64748B" metalness={0.9} />
        </mesh>
      ))}

      {/* 2. Conical Steamer Lid (Lifts upward & tilts back) */}
      <group
        position={[0, 0.32 + lidLift * 0.45, -lidLift * 0.15]}
        rotation={[-lidLift * 0.4, 0, 0]}
      >
        <mesh castShadow>
          <coneGeometry args={[0.31, 0.18, 28]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Top Handle Knob */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.02, 0.03, 0.06, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} />
        </mesh>
      </group>

      {/* 3. Perforated Steamer Tier / Idli Plate (Lifts upward when lid opens) */}
      <group position={[0, 0.22 + trayLift * 0.22, 0]}>
        {/* Circular Plate */}
        <mesh receiveShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.015, 24]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.25} />
        </mesh>

        {/* 4 Steaming Pillowy Soft Idlis on Tier */}
        {[
          [-0.12, -0.12],
          [0.12, -0.12],
          [-0.12, 0.12],
          [0.12, 0.12]
        ].map(([ix, iz], idx) => {
          // If served, hide 2 of them from the tray
          if (serveProgress > 0.5 && idx < 2) return null;

          return (
            <mesh key={idx} position={[ix, 0.025, iz]} castShadow receiveShadow>
              <cylinderGeometry args={[0.075, 0.075, 0.032, 20]} />
              <meshStandardMaterial
                color="#FFFFFF" // Pillowy white rice fermented crumb
                roughness={0.8}
                metalness={0.02}
              />
            </mesh>
          );
        })}
      </group>

      {/* 4. Banana Leaf Serving Platter with 2 Plated Idlis */}
      {serveProgress > 0.2 && (
        <group
          position={[0.38, 0.015, 0.18]}
          scale={[serveProgress, serveProgress, serveProgress]}
        >
          {/* Banana Leaf Platter */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.42, 0.28]} />
            <meshStandardMaterial color="#16A34A" roughness={0.85} />
          </mesh>

          {/* Two Served Hot Idlis */}
          <mesh position={[-0.08, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.078, 0.035, 20]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
          </mesh>
          <mesh position={[0.08, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.078, 0.035, 20]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
          </mesh>

          {/* Coconut Chutney Cup with Tempered Mustard Seeds */}
          <mesh position={[-0.08, 0.03, -0.09]}>
            <cylinderGeometry args={[0.04, 0.03, 0.03, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[-0.08, 0.042, -0.09]}>
            <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
          </mesh>

          {/* Hot Sambar Bowl */}
          <mesh position={[0.08, 0.03, -0.09]}>
            <cylinderGeometry args={[0.04, 0.03, 0.03, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[0.08, 0.042, -0.09]}>
            <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
            <meshStandardMaterial color="#B45309" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* 5. Dense Billowing Steam Rising from Steamer Pot */}
      <SteamParticles
        count={70}
        position={[0, 0.35, 0]}
        scale={1.1}
        intensity={lidLift > 0.1 && localP < 0.95 ? 2.0 : 0.3}
      />
    </group>
  );
}
