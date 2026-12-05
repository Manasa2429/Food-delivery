import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createIdliTexture, createBananaLeafTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Photorealistic 3D Steaming Pillowy Idli Platter Scene
 * Features:
 * - Commercial Stainless-Steel Steamer Pot with side handles
 * - Perforated Steamer Tier with 4 pearl-white pillowy idlis
 * - Shimmering golden cow ghee drizzle streaming over the warm idlis
 * - Traditional red spicy podi (gunpowder) seasoning specks
 * - Emerald banana leaf platter with katoris of authentic sambar & coconut dip
 * - Dense, atmospheric rising steam plume
 */
export default function IdliScene3D({ cycleProgress = 0, isHovered = false }) {
  const groupRef = useRef();
  const idliPlateRef = useRef();
  const steamerLidRef = useRef();

  const idliTexture = useMemo(() => createIdliTexture(), []);
  const bananaLeafTexture = useMemo(() => createBananaLeafTexture(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      // Gentle orbital floating motion
      groupRef.current.rotation.y = 0.3 + Math.sin(t * 0.45) * 0.15;
      groupRef.current.position.y = Math.sin(t * 1.5) * 0.03;
    }

    // Steamer lid lift action: Gently tilts and hovers upward revealing the idlis
    if (steamerLidRef.current) {
      steamerLidRef.current.position.y = 0.52 + Math.sin(t * 1.2) * 0.04;
      steamerLidRef.current.rotation.x = -0.3 + Math.sin(t * 0.8) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.05, 0]} scale={[1.22, 1.22, 1.22]}>
      {/* 1. FRESH BANANA LEAF BASE */}
      <group position={[0, -0.16, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.5, 0.95, 16, 16]} />
          <meshStandardMaterial
            map={bananaLeafTexture}
            roughness={0.65}
            metalness={0.08}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 2. POLISHED STAINLESS STEEL STEAMER POT */}
      <group position={[0, -0.08, 0]}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[0.56, 0.52, 0.22, 32]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Pot Loop Handles */}
        {[-0.6, 0.6].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.06, 0.014, 8, 16]} />
            <meshStandardMaterial color="#64748B" metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 3. LIFTED CONICAL STEAMER LID */}
      <group ref={steamerLidRef} position={[0, 0.52, -0.2]}>
        <mesh castShadow>
          <coneGeometry args={[0.58, 0.22, 32]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Top Handle Knob */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.08, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} />
        </mesh>
      </group>

      {/* 4. PERFORATED STEAMING TIER WITH 4 PILLOWY SOFT IDLIS */}
      <group ref={idliPlateRef} position={[0, 0.06, 0]}>
        {/* Perforated stainless steel circular tier */}
        <mesh receiveShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.02, 32]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.25} />
        </mesh>

        {/* 4 Pillowy Soft Pearl-White Idlis */}
        {[
          [-0.18, -0.16],
          [0.18, -0.16],
          [-0.18, 0.16],
          [0.18, 0.16]
        ].map(([ix, iz], idx) => (
          <group key={idx} position={[ix, 0.045, iz]}>
            {/* Pillowy rounded idli body */}
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.13, 28, 20]} />
              <meshStandardMaterial
                map={idliTexture}
                color="#FFFFFF"
                roughness={0.75}
                metalness={0.02}
                bumpMap={idliTexture}
                bumpScale={0.015}
              />
            </mesh>

            {/* Shimmering Liquid Cow Ghee Sheen Droplet */}
            <mesh position={[0, 0.115, 0]}>
              <cylinderGeometry args={[0.045, 0.06, 0.01, 16]} />
              <meshStandardMaterial
                color="#F59E0B" // Rich golden ghee
                roughness={0.1}
                metalness={0.3}
                transparent
                opacity={0.8}
              />
            </mesh>

            {/* Red Spicy Milagai Podi (Gunpowder) Specks */}
            {[
              [0.03, 0.125, 0.02],
              [-0.04, 0.123, -0.03],
              [0.02, 0.126, -0.04],
              [-0.02, 0.124, 0.04]
            ].map(([px, py, pz], pIdx) => (
              <mesh key={pIdx} position={[px, py, pz]}>
                <sphereGeometry args={[0.007, 6, 6]} />
                <meshStandardMaterial color="#DC2626" roughness={0.9} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* 5. ACCOMPANIMENTS: SPICED SAMBAR & COCONUT CHUTNEY */}
      <group position={[0.54, -0.06, 0.28]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.11, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshStandardMaterial color="#B45309" roughness={0.3} metalness={0.15} />
        </mesh>
      </group>

      <group position={[-0.54, -0.06, 0.28]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.11, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
        </mesh>
      </group>

      {/* 6. DENSE RISING VOLUMETRIC STEAM CLOUD */}
      <SteamParticles count={75} position={[0, 0.22, 0]} scale={1.1} intensity={1.8} />
      <SteamParticles count={35} position={[0.54, 0.06, 0.28]} scale={0.4} intensity={0.9} />
    </group>
  );
}
