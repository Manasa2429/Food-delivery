import React, { useMemo } from 'react';
import * as THREE from 'three';
import SteamParticles from '../SteamParticles';

/**
 * Scene 4: Crispy Medu Vada
 * Scroll range: 0.60 -> 0.80
 * 1. Fluffy urad dal batter prepared
 * 2. Hand shapes the ring with central hole
 * 3. Lowers into shimmering oil kadai with bubbling sizzle
 * 4. Frying: Transforms into porous, dark golden-crisp crust with visible peppercorns
 * 5. Lifted and served alongside fresh coconut chutney and spicy red dip
 */
export default function VadaScene({ scrollProgress = 0 }) {
  // Local progress [0, 1] within 0.60 to 0.80
  const localP = useMemo(() => {
    return Math.min(Math.max((scrollProgress - 0.6) / 0.2, 0), 1);
  }, [scrollProgress]);

  // Stage milestones
  const shapeProgress = Math.min(localP / 0.35, 1.0); // 0 -> 1 ring forms & enters oil
  const fryProgress = Math.min(Math.max((localP - 0.3) / 0.45, 0), 1); // 0 -> 1 color deepens
  const liftProgress = Math.min(Math.max((localP - 0.75) / 0.25, 0), 1); // 0 -> 1 plated

  // Color changes from pale white urad dal batter to crispy golden-brown crust
  const vadaColor = useMemo(() => {
    const rawColor = new THREE.Color('#F1F5F9'); // Fluffy white raw batter
    const goldenFry = new THREE.Color('#B45309'); // Deep golden crunchy crust
    return rawColor.clone().lerp(goldenFry, fryProgress);
  }, [fryProgress]);

  return (
    <group position={[0.9, 0.92, 0]}>
      {/* 1. Deep Frying Kadai with Hot Oil */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <sphereGeometry args={[0.32, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial
          color="#1E293B" // Cast iron
          metalness={0.8}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Shimmering Oil Surface */}
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.29, 20]} />
        <meshStandardMaterial
          color="#D97706"
          roughness={0.15}
          metalness={0.3}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* 2. Medu Vada Mesh (Torus geometry with central hole) */}
      <group
        position={[
          liftProgress > 0 ? liftProgress * 0.38 : 0,
          0.1 + (1.0 - shapeProgress) * 0.15 + (liftProgress * 0.18),
          liftProgress > 0 ? liftProgress * 0.2 : 0
        ]}
        rotation={[Math.PI / 2 - liftProgress * 0.4, 0, 0]}
        scale={[0.9 + shapeProgress * 0.1, 0.9 + shapeProgress * 0.1, 0.9 + shapeProgress * 0.1]}
      >
        {/* Golden Porous Donut Ring */}
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.09, 0.048, 16, 24]} />
          <meshStandardMaterial
            color={vadaColor}
            roughness={0.8}
            metalness={0.05}
          />
        </mesh>

        {/* Visible Cracked Black Peppercorn Specks on Vada Crust */}
        {[
          [0.08, 0.04, 0.04],
          [-0.07, -0.05, 0.03],
          [0.04, -0.08, -0.04],
          [-0.05, 0.07, -0.03]
        ].map(([px, py, pz], idx) => (
          <mesh key={idx} position={[px, py, pz]}>
            <sphereGeometry args={[0.007, 6, 6]} />
            <meshStandardMaterial color="#0F172A" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 3. Second Vada already crisping in Kadai */}
      <group position={[-0.08, 0.095, -0.06]} rotation={[Math.PI / 2, 0, 0.4]} scale={[0.85, 0.85, 0.85]}>
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.09, 0.048, 16, 24]} />
          <meshStandardMaterial color="#B45309" roughness={0.8} />
        </mesh>
      </group>

      {/* 4. Plated Serving Presentation on White Ceramic Plate */}
      {liftProgress > 0.5 && (
        <group
          position={[0.42, 0.015, 0.2]}
          scale={[Math.min((liftProgress - 0.5) / 0.5, 1), 1, Math.min((liftProgress - 0.5) / 0.5, 1)]}
        >
          {/* Ceramic Plate */}
          <mesh position={[0, 0.01, 0]} receiveShadow>
            <cylinderGeometry args={[0.22, 0.2, 0.02, 24]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>

          {/* Coconut Chutney Katori */}
          <mesh position={[-0.08, 0.03, -0.08]}>
            <cylinderGeometry args={[0.04, 0.03, 0.03, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[-0.08, 0.042, -0.08]}>
            <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>

          {/* Spicy Red Tomato-Chilli Chutney Katori */}
          <mesh position={[0.08, 0.03, -0.08]}>
            <cylinderGeometry args={[0.04, 0.03, 0.03, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh position={[0.08, 0.042, -0.08]}>
            <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
            <meshStandardMaterial color="#DC2626" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* 5. Bubbling Fryer Sizzle Particles */}
      <SteamParticles
        count={50}
        position={[0, 0.15, 0]}
        scale={0.8}
        intensity={localP > 0.15 && localP < 0.95 ? 1.5 : 0.2}
      />
    </group>
  );
}
