import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Professional Indian Commercial Kitchen Environment
 * Features a brushed stainless-steel prep counter, overhead exhaust hood,
 * hanging brass/copper utensils, atmospheric shelf spices, and dynamic gas flame lighting.
 */
export default function KitchenEnvironment({ scrollProgress = 0 }) {
  const flameRef = useRef();

  // Subtle gas flame flicker
  useFrame(({ clock }) => {
    if (flameRef.current) {
      const t = clock.getElapsedTime();
      flameRef.current.intensity = 1.2 + Math.sin(t * 12) * 0.2 + Math.cos(t * 24) * 0.15;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Main Stainless Steel Commercial Cooking Counter */}
      <mesh position={[0, 0.45, 0]} receiveShadow castShadow>
        <boxGeometry args={[7.2, 0.9, 2.2]} />
        <meshStandardMaterial
          color="#94A3B8"
          metalness={0.88}
          roughness={0.22}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Counter Top Inset Edge / Marine Trim */}
      <mesh position={[0, 0.905, 0]}>
        <boxGeometry args={[7.24, 0.03, 2.24]} />
        <meshStandardMaterial color="#64748B" metalness={0.92} roughness={0.15} />
      </mesh>

      {/* Counter Base Kick Plate */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[7.0, 0.1, 2.0]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* 2. Commercial Stainless Steel Back Wall / Kitchen Splashback */}
      <mesh position={[0, 2.2, -1.12]} receiveShadow>
        <planeGeometry args={[9.0, 3.2]} />
        <meshStandardMaterial
          color="#334155"
          metalness={0.65}
          roughness={0.35}
        />
      </mesh>

      {/* Upper Utensil Hanging Rail */}
      <group position={[0, 2.7, -1.05]}>
        {/* Steel Rail Tube */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 6.0, 16]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Hanging Brass Ladles, Skimmers, and Katoris */}
        {[-2.2, -1.4, -0.6, 0.6, 1.4, 2.2].map((xPos, idx) => (
          <group key={idx} position={[xPos, -0.3, 0]}>
            {/* Hook */}
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.08, 8]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.9} />
            </mesh>
            {/* Handle */}
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.28, 8]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#E7B96B" : "#CBD5E1"} // Muted Gold / Brass & Steel
                metalness={0.85}
                roughness={0.25}
              />
            </mesh>
            {/* Bowl/Scoop */}
            <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI]}>
              <sphereGeometry args={[0.045, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#E7B96B" : "#CBD5E1"}
                metalness={0.88}
                roughness={0.25}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Overhead Exhaust Hood / Chimney */}
      <group position={[0, 3.4, -0.2]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[7.4, 0.6, 1.8]} />
          <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Hood Warm Spotlights (Downlights) */}
        {[-2.0, 0, 2.0].map((x, i) => (
          <mesh key={i} position={[x, -0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.1, 16]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        ))}
      </group>

      {/* Spice Jars on Floating Counter Shelf */}
      <group position={[-2.6, 1.35, -0.9]}>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[1.5, 0.04, 0.24]} />
          <meshStandardMaterial color="#64748B" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Colorful Indian Spice Jars: Turmeric, Chilli, Coriander, Garam Masala */}
        {[-0.55, -0.2, 0.15, 0.5].map((x, idx) => {
          const spiceColors = ['#F59E0B', '#EF4444', '#10B981', '#78350F'];
          return (
            <group key={idx} position={[x, 0.1, 0]}>
              {/* Glass Jar Body */}
              <mesh>
                <cylinderGeometry args={[0.065, 0.065, 0.16, 16]} />
                <meshStandardMaterial
                  color="#FFFFFF"
                  transparent
                  opacity={0.35}
                  roughness={0.1}
                  metalness={0.1}
                />
              </mesh>
              {/* Inner Spice Volume */}
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.12, 14]} />
                <meshStandardMaterial color={spiceColors[idx]} roughness={0.85} />
              </mesh>
              {/* Brass/Steel Lid */}
              <mesh position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.025, 16]} />
                <meshStandardMaterial color="#E7B96B" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Dynamic Blue-Orange Gas Flame Light (at active cooking station) */}
      <pointLight
        ref={flameRef}
        position={[
          scrollProgress < 0.2
            ? -1.8 // Dosa station
            : scrollProgress < 0.4
            ? -0.9 // Idli station
            : scrollProgress < 0.6
            ? 0.0  // Poori station
            : scrollProgress < 0.8
            ? 0.9  // Vada station
            : 1.8, // Biryani station
          0.88,
          0.0
        ]}
        color="#F36B38"
        intensity={1.4}
        distance={2.5}
      />
    </group>
  );
}
