import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Floating 3D Culinary Ingredients & Spices
 * Delicate coriander leaves, chili flakes, peppercorns, and sesame seeds
 * drifting in ambient 3D orbit around the main culinary stage.
 */
export default function FloatingIngredients3D() {
  const groupRef = useRef();

  // Pre-generate 35 floating particles with random orbits
  const particles = useMemo(() => {
    const list = [];
    for (let i = 0; i < 35; i++) {
      const radius = 1.3 + Math.random() * 1.4;
      const angle = (i / 35) * Math.PI * 2;
      list.push({
        baseX: Math.cos(angle) * radius,
        baseY: (Math.random() - 0.5) * 1.4,
        baseZ: Math.sin(angle) * radius,
        speed: 0.2 + Math.random() * 0.35,
        rotSpeedX: (Math.random() - 0.5) * 1.5,
        rotSpeedY: (Math.random() - 0.5) * 1.5,
        type: i % 4, // 0: green herb leaf, 1: red chili flake, 2: black peppercorn, 3: golden sesame
        scale: 0.035 + Math.random() * 0.045
      });
    }
    return list;
  }, []);

  const itemsRef = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    particles.forEach((p, idx) => {
      const el = itemsRef.current[idx];
      if (!el) return;

      // Gentle floating bob & orbit
      const curAngle = t * p.speed * 0.3 + idx;
      const r = Math.sqrt(p.baseX * p.baseX + p.baseZ * p.baseZ);
      el.position.x = Math.cos(curAngle) * r;
      el.position.z = Math.sin(curAngle) * r;
      el.position.y = p.baseY + Math.sin(t * p.speed + idx) * 0.12;

      el.rotation.x += p.rotSpeedX * 0.01;
      el.rotation.y += p.rotSpeedY * 0.01;
    });
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, idx) => {
        if (p.type === 0) {
          // Fresh green herb leaf
          return (
            <mesh
              key={idx}
              ref={(ref) => (itemsRef.current[idx] = ref)}
              position={[p.baseX, p.baseY, p.baseZ]}
              scale={[p.scale, p.scale * 1.5, p.scale]}
            >
              <planeGeometry args={[1, 1]} />
              <meshStandardMaterial
                color="#22C55E"
                roughness={0.6}
                side={THREE.DoubleSide}
                transparent
                opacity={0.85}
              />
            </mesh>
          );
        } else if (p.type === 1) {
          // Vibrant red chili ring / flake
          return (
            <mesh
              key={idx}
              ref={(ref) => (itemsRef.current[idx] = ref)}
              position={[p.baseX, p.baseY, p.baseZ]}
              scale={[p.scale * 0.8, p.scale * 0.8, p.scale * 0.8]}
            >
              <torusGeometry args={[0.8, 0.25, 6, 12]} />
              <meshStandardMaterial color="#EF4444" roughness={0.4} />
            </mesh>
          );
        } else if (p.type === 2) {
          // Cracked black peppercorn
          return (
            <mesh
              key={idx}
              ref={(ref) => (itemsRef.current[idx] = ref)}
              position={[p.baseX, p.baseY, p.baseZ]}
              scale={[p.scale * 0.6, p.scale * 0.6, p.scale * 0.6]}
            >
              <dodecahedronGeometry args={[0.8, 0]} />
              <meshStandardMaterial color="#1E293B" roughness={0.9} />
            </mesh>
          );
        } else {
          // Golden sesame seed
          return (
            <mesh
              key={idx}
              ref={(ref) => (itemsRef.current[idx] = ref)}
              position={[p.baseX, p.baseY, p.baseZ]}
              scale={[p.scale * 0.5, p.scale * 0.9, p.scale * 0.5]}
            >
              <sphereGeometry args={[0.8, 8, 8]} />
              <meshStandardMaterial color="#FDE68A" roughness={0.5} />
            </mesh>
          );
        }
      })}
    </group>
  );
}
