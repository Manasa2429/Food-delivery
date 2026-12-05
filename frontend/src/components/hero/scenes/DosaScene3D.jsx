import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createDosaTexture, createBananaLeafTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Photorealistic 3D Authentic Mysore Masala Dosa Scene
 * Features:
 * - Seasoned Cast-Iron Tawa with brushed metallic rim & handles
 * - Crispy Golden Mysore Dosa Roll with roasted ridges & visible spiced potato masala
 * - Melting white butter (benne) cube sliding along the crust with liquid butter trail
 * - Fresh emerald banana leaf base with realistic venation
 * - Authentic stainless steel / ceramic katoris of thick dal sambar & coconut chutney
 * - Swirling rising steam ribbons
 */
export default function DosaScene3D({ cycleProgress = 0, isHovered = false }) {
  const groupRef = useRef();
  const butterCubeRef = useRef();
  const dosaRollRef = useRef();

  const dosaTexture = useMemo(() => createDosaTexture(), []);
  const bananaLeafTexture = useMemo(() => createBananaLeafTexture(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      // Gentle floating and camera angle pan
      groupRef.current.rotation.y = -0.2 + Math.sin(t * 0.4) * 0.12;
      groupRef.current.position.y = Math.sin(t * 1.6) * 0.025;
    }

    // Butter melting slide motion: Slides across the hot dosa surface
    if (butterCubeRef.current) {
      const slide = Math.sin(t * 1.8) * 0.12;
      butterCubeRef.current.position.x = slide;
      // Butter slowly melts / shrinks slightly
      const meltScale = 0.85 + Math.sin(t * 0.9) * 0.1;
      butterCubeRef.current.scale.set(meltScale, meltScale * 0.7, meltScale);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.05, 0]} scale={[1.25, 1.25, 1.25]}>
      {/* 1. FRESH EMERALD BANANA LEAF BASE */}
      <group position={[0, -0.16, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.5, 0.9, 16, 16]} />
          <meshStandardMaterial
            map={bananaLeafTexture}
            roughness={0.65}
            metalness={0.08}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 2. HEAVY CAST-IRON TAWA / BASE PLATE */}
      <mesh position={[0, -0.18, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.78, 0.8, 0.04, 32]} />
        <meshStandardMaterial color="#1E293B" metalness={0.88} roughness={0.35} />
      </mesh>
      {/* Tawa Steel Rim Handle */}
      <mesh position={[-0.86, -0.18, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.2, 16]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 3. CRISPY GOLDEN MYSORE MASALA DOSA (Cylindrical Roll) */}
      <group ref={dosaRollRef} position={[0, 0.02, 0]} rotation={[0, 0.1, Math.PI / 2]}>
        {/* Main Dosa Cylinder with Roasted Texture */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.13, 1.05, 32, 1, true]} />
          <meshStandardMaterial
            map={dosaTexture}
            color="#D97706"
            roughness={0.5}
            metalness={0.1}
            bumpMap={dosaTexture}
            bumpScale={0.025}
          />
        </mesh>

        {/* Spiced Potato Masala Filling Peeking Out Ends */}
        {[-0.52, 0.52].map((xEnd, idx) => (
          <mesh key={idx} position={[0, xEnd, 0]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color="#EAB308" roughness={0.85} /> {/* Turmeric Yellow Masala */}
          </mesh>
        ))}

        {/* Melting Liquid Butter Glisten Trail */}
        <mesh position={[0.132, 0, 0]} rotation={[0, 0, 0]}>
          <planeGeometry args={[0.05, 0.5]} />
          <meshBasicMaterial color="#FEF08A" transparent opacity={0.65} />
        </mesh>
      </group>

      {/* 4. MELTING WHITE BUTTER CUBE (Benne) Sliding on Top */}
      <group ref={butterCubeRef} position={[0, 0.18, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.07, 0.055, 0.07]} />
          <meshStandardMaterial
            color="#FEFCE8" // Pure white-cream butter
            roughness={0.25}
            metalness={0.05}
          />
        </mesh>
        {/* Soft glistening butter droplet */}
        <pointLight color="#FEF08A" intensity={1.5} distance={0.8} />
      </group>

      {/* 5. ACCOMPANIMENTS: FRESH COCONUT CHUTNEY & LENTIL SAMBAR */}
      {/* Bowl 1: Fragrant Sambar with Coriander & Curry Leaves */}
      <group position={[0.48, -0.06, 0.32]}>
        {/* Ceramic Katori */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.11, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
        </mesh>
        {/* Sambar Liquid Surface */}
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshStandardMaterial color="#B45309" roughness={0.3} metalness={0.15} />
        </mesh>
        {/* Green Curry Leaf & Mustard Seed Garnish */}
        <mesh position={[0.02, 0.052, 0.02]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color="#15803D" roughness={0.7} />
        </mesh>
      </group>

      {/* Bowl 2: Fresh Ground Coconut Chutney with Mustard Seeds */}
      <group position={[-0.48, -0.06, 0.32]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.11, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
        </mesh>
        {/* Chutney Liquid Surface */}
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
        </mesh>
        {/* Black Mustard Seed Specks */}
        {[
          [0.03, 0.05, 0.02],
          [-0.04, 0.05, -0.03],
          [0.01, 0.05, -0.04]
        ].map(([sx, sy, sz], i) => (
          <mesh key={i} position={[sx, sy, sz]}>
            <sphereGeometry args={[0.008, 6, 6]} />
            <meshStandardMaterial color="#0F172A" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 6. SWIRLING VOLUMETRIC STEAM RIBBONS */}
      <SteamParticles count={55} position={[0, 0.18, 0]} scale={0.9} intensity={1.4} />
      <SteamParticles count={25} position={[0.48, 0.06, 0.32]} scale={0.4} intensity={0.9} />
    </group>
  );
}
