import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import SteamParticles from '../SteamParticles';

/**
 * Scene 1: Masala Dosa Preparation
 * Scroll range: 0.0 -> 0.20
 * 1. Cast-iron tawa with sizzle
 * 2. Fermented batter pours & spreads in circular spiral
 * 3. Roasting: Shader color transitions from raw ivory to golden-crisp with roasted rings
 * 4. Red chutney brush & potato masala filling added
 * 5. Chef folds dosa into crispy golden roll served on banana leaf plate
 */
export default function DosaScene({ scrollProgress = 0 }) {
  const batterMeshRef = useRef();
  const fillingMeshRef = useRef();
  const rollMeshRef = useRef();
  const ladleRef = useRef();

  // Local progress normalized [0, 1] within 0% to 20%
  const localP = useMemo(() => {
    return Math.min(Math.max((scrollProgress - 0.0) / 0.2, 0), 1);
  }, [scrollProgress]);

  // Stage flags based on local progress
  // 0.0 -> 0.45: Spreading batter
  // 0.45 -> 0.70: Roasting & turning golden, adding masala
  // 0.70 -> 1.00: Folding and rolling into finished dosa
  const spreadScale = Math.min(localP / 0.45, 1.0);
  const roastProgress = Math.min(Math.max((localP - 0.35) / 0.35, 0), 1);
  const foldProgress = Math.min(Math.max((localP - 0.7) / 0.3, 0), 1);

  // Dynamic color interpolation: Raw ivory (#F5F5DC) -> Golden roast (#C68B29) -> Deep crispy edge (#8B4513)
  const currentColor = useMemo(() => {
    const rawColor = new THREE.Color('#F8FAFC');
    const goldenColor = new THREE.Color('#D97706');
    const crispColor = new THREE.Color('#92400E');
    if (roastProgress < 0.6) {
      return rawColor.clone().lerp(goldenColor, roastProgress / 0.6);
    } else {
      return goldenColor.clone().lerp(crispColor, (roastProgress - 0.6) / 0.4);
    }
  }, [roastProgress]);

  useFrame(({ clock }) => {
    if (ladleRef.current && localP < 0.5) {
      const t = clock.getElapsedTime();
      // Ladle circular spiral motion
      ladleRef.current.position.x = -1.8 + Math.cos(t * 8) * (0.04 + spreadScale * 0.12);
      ladleRef.current.position.z = Math.sin(t * 8) * (0.04 + spreadScale * 0.12);
    }
  });

  return (
    <group position={[-1.8, 0.92, 0]}>
      {/* 1. Heavy Cast-Iron Commercial Flat Tawa */}
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.42, 0.44, 0.04, 32]} />
        <meshStandardMaterial
          color="#1E293B" // Seasoned black cast iron
          metalness={0.8}
          roughness={0.35}
        />
      </mesh>

      {/* Tawa Steel Rim Handle */}
      <mesh position={[-0.48, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.16, 12]} />
        <meshStandardMaterial color="#64748B" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 2. Flat Spreading Dosa Sheet (Visible until folded) */}
      {foldProgress < 0.95 && (
        <group scale={[spreadScale, 1, spreadScale]}>
          <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.34, 32]} />
            <meshStandardMaterial
              color={currentColor}
              roughness={0.7}
              metalness={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Red Mysore Chutney Smear (Appears during roasting) */}
          {roastProgress > 0.3 && (
            <mesh
              position={[0, 0.043, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[Math.min((roastProgress - 0.3) / 0.4, 1), Math.min((roastProgress - 0.3) / 0.4, 1), 1]}
            >
              <ringGeometry args={[0.08, 0.26, 24]} />
              <meshBasicMaterial color="#DC2626" transparent opacity={0.65} />
            </mesh>
          )}

          {/* Golden Spiced Potato Masala Center Dollop */}
          {roastProgress > 0.6 && (
            <mesh
              ref={fillingMeshRef}
              position={[0, 0.058, 0]}
              scale={[Math.min((roastProgress - 0.6) / 0.4, 1), 1, Math.min((roastProgress - 0.6) / 0.4, 1)]}
            >
              <cylinderGeometry args={[0.06, 0.08, 0.03, 16]} />
              <meshStandardMaterial color="#EAB308" roughness={0.9} /> {/* Turmeric Yellow Masala */}
            </mesh>
          )}
        </group>
      )}

      {/* 3. Golden Cylindrical Rolled Dosa (Transitions in during fold) */}
      {foldProgress > 0.2 && (
        <group
          ref={rollMeshRef}
          position={[0, 0.045 + foldProgress * 0.03, 0]}
          scale={[foldProgress, foldProgress, foldProgress]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.52, 24, 1, true]} />
            <meshStandardMaterial
              color="#B45309" // Crispy Roasted Gold
              roughness={0.65}
              metalness={0.1}
            />
          </mesh>
          {/* Inner Potato Masala Peeking out ends */}
          <mesh position={[0, -0.24, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#EAB308" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#EAB308" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* 4. Serving Banana Leaf Platter (Sliding in during fold) */}
      {foldProgress > 0.5 && (
        <group
          position={[0.42, 0.015, 0.2]}
          scale={[Math.min((foldProgress - 0.5) / 0.5, 1), 1, Math.min((foldProgress - 0.5) / 0.5, 1)]}
        >
          {/* Banana Leaf Platter */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.48, 0.28]} />
            <meshStandardMaterial color="#15803D" roughness={0.8} /> {/* Fresh Banana Leaf */}
          </mesh>
          {/* Small Ceramic Katori of Chutney */}
          <mesh position={[-0.14, 0.03, -0.06]}>
            <cylinderGeometry args={[0.04, 0.03, 0.035, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[-0.14, 0.045, -0.06]}>
            <cylinderGeometry args={[0.036, 0.036, 0.01, 16]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} /> {/* White Coconut Chutney */}
          </mesh>
          {/* Small Bowl of Sambar */}
          <mesh position={[-0.14, 0.03, 0.06]}>
            <cylinderGeometry args={[0.04, 0.03, 0.035, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[-0.14, 0.045, 0.06]}>
            <cylinderGeometry args={[0.036, 0.036, 0.01, 16]} />
            <meshStandardMaterial color="#B45309" roughness={0.7} /> {/* Aromatic Sambar */}
          </mesh>
        </group>
      )}

      {/* 5. Tawa Heat & Steam Vapor */}
      <SteamParticles
        count={50}
        position={[0, 0.06, 0]}
        scale={0.8}
        intensity={localP > 0.1 && localP < 0.95 ? 1.4 : 0.2}
      />
    </group>
  );
}
