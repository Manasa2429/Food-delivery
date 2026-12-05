import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createIdliTexture, createBananaLeafTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 1: Steaming Idlis Drop One-By-One & Chili Powder (Podi) Sprinkle
 * Exact user requirement: "one by one idli should be dropped in that video, and then some chili powder should be added."
 * Duration: 4.5s
 */
export default function IdliDropScene({ progress = 0 }) {
  // progress goes from 0.0 to 1.0 (corresponds to 0.0s to 4.5s)
  const time = progress * 4.5;

  const idliTexture = useMemo(() => createIdliTexture(), []);
  const bananaLeafTexture = useMemo(() => createBananaLeafTexture(), []);

  // Pre-generate 90 chili powder specks
  const podiParticles = useMemo(() => {
    const list = [];
    for (let i = 0; i < 90; i++) {
      list.push({
        x: (Math.random() - 0.5) * 0.36,
        z: (Math.random() - 0.5) * 0.32,
        fallDelay: 2.2 + Math.random() * 1.4, // fall between 2.2s and 3.6s
        speed: 1.8 + Math.random() * 1.2,
        size: 0.005 + Math.random() * 0.006,
        color: Math.random() > 0.3 ? '#DC2626' : '#EA580C' // Crimson red & roasted chili
      });
    }
    return list;
  }, []);

  // Physics drop calculation for each idli:
  // Starts high, drops with gravity, squashes on impact, bounces and settles
  const calcDrop = (startTime, targetPos) => {
    if (time < startTime) {
      return { y: 1.8, scaleY: 1, scaleXZ: 1, visible: false };
    }
    const elapsed = time - startTime;
    if (elapsed < 0.4) {
      // Falling with acceleration
      const dropProgress = elapsed / 0.4;
      const y = 1.8 - Math.pow(dropProgress, 2) * (1.8 - targetPos[1]);
      return { y, scaleY: 1.1, scaleXZ: 0.95, visible: true };
    } else if (elapsed < 0.55) {
      // Squash on impact
      const squashP = (elapsed - 0.4) / 0.15;
      const squash = Math.sin(squashP * Math.PI) * 0.22;
      return { y: targetPos[1] - squash * 0.02, scaleY: 1.0 - squash, scaleXZ: 1.0 + squash * 0.5, visible: true };
    } else if (elapsed < 0.8) {
      // Small elastic bounce
      const bounceP = (elapsed - 0.55) / 0.25;
      const bounce = Math.sin(bounceP * Math.PI) * 0.08;
      return { y: targetPos[1] + bounce, scaleY: 1.0 + bounce * 0.3, scaleXZ: 1.0 - bounce * 0.15, visible: true };
    } else {
      // Settled
      return { y: targetPos[1], scaleY: 1.0, scaleXZ: 1.0, visible: true };
    }
  };

  const idli1 = calcDrop(0.2, [-0.13, 0.045, -0.06]);
  const idli2 = calcDrop(0.7, [0.13, 0.045, -0.06]);
  const idli3 = calcDrop(1.2, [0.0, 0.045, 0.09]);

  // Ghee stream progress (2.0s -> 3.2s)
  const gheeProgress = Math.min(Math.max((time - 1.9) / 1.1, 0), 1.0);

  return (
    <group position={[0, -0.1, 0]}>
      {/* 1. FRESH BANANA LEAF PLATTER ON PORCELAIN DISH */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.42, 0.38, 0.03, 36]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.15} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.012, 0]}>
          <torusGeometry args={[0.415, 0.012, 12, 36]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.4, 36]} />
          <meshStandardMaterial map={bananaLeafTexture} roughness={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 2. THE 3 STEAMING IDLIS DROPPING ONE BY ONE */}
      {/* Idli #1 (Left) */}
      {idli1.visible && (
        <group
          position={[-0.13, idli1.y, -0.06]}
          scale={[idli1.scaleXZ, idli1.scaleY, idli1.scaleXZ]}
        >
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.1, 28, 20]} />
            <meshStandardMaterial
              map={idliTexture}
              color="#FFFFFF"
              roughness={0.75}
              metalness={0.02}
              bumpMap={idliTexture}
              bumpScale={0.015}
            />
          </mesh>
        </group>
      )}

      {/* Idli #2 (Right) */}
      {idli2.visible && (
        <group
          position={[0.13, idli2.y, -0.06]}
          scale={[idli2.scaleXZ, idli2.scaleY, idli2.scaleXZ]}
        >
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.1, 28, 20]} />
            <meshStandardMaterial
              map={idliTexture}
              color="#FFFFFF"
              roughness={0.75}
              metalness={0.02}
              bumpMap={idliTexture}
              bumpScale={0.015}
            />
          </mesh>
        </group>
      )}

      {/* Idli #3 (Front Center) */}
      {idli3.visible && (
        <group
          position={[0.0, idli3.y, 0.09]}
          scale={[idli3.scaleXZ, idli3.scaleY, idli3.scaleXZ]}
        >
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.105, 28, 20]} />
            <meshStandardMaterial
              map={idliTexture}
              color="#FFFFFF"
              roughness={0.75}
              metalness={0.02}
              bumpMap={idliTexture}
              bumpScale={0.015}
            />
          </mesh>
        </group>
      )}

      {/* 3. GOLDEN COW GHEE STREAM (Drizzles over the idlis) */}
      {gheeProgress > 0 && (
        <group position={[0, 0.06, 0]}>
          {/* Ghee pool and drops */}
          {[
            [-0.13, -0.06],
            [0.13, -0.06],
            [0.0, 0.09]
          ].map(([gx, gz], idx) => (
            <mesh
              key={idx}
              position={[gx, 0.065, gz]}
              scale={[gheeProgress, gheeProgress, gheeProgress]}
            >
              <cylinderGeometry args={[0.035, 0.045, 0.008, 16]} />
              <meshStandardMaterial
                color="#F59E0B" // Pure Cow Ghee
                roughness={0.15}
                metalness={0.3}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. CHILI POWDER (MILAGAI PODI) PARTICLES SPRINKLE */}
      {time > 2.1 && (
        <group>
          {podiParticles.map((p, idx) => {
            if (time < p.fallDelay) return null;
            const fallElapsed = time - p.fallDelay;
            // Particles fall from height 0.8 down to idli surface height (~0.12)
            const curY = Math.max(0.12, 0.8 - fallElapsed * p.speed);

            return (
              <mesh key={idx} position={[p.x, curY, p.z]}>
                <sphereGeometry args={[p.size, 6, 6]} />
                <meshStandardMaterial color={p.color} roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 5. ACCOMPANIMENTS: HOT SAMBAR & COCONUT CHUTNEY BOWLS */}
      <group position={[0.34, 0.025, 0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.06, 20]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.075, 16]} />
          <meshStandardMaterial color="#B45309" roughness={0.3} /> {/* Spiced Sambar */}
        </mesh>
      </group>

      <group position={[-0.34, 0.025, 0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.06, 20]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.075, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} /> {/* Coconut Chutney */}
        </mesh>
      </group>

      {/* 6. VOLUMETRIC STEAM */}
      <SteamParticles count={45} position={[0, 0.14, 0]} scale={0.75} intensity={1.5} />
    </group>
  );
}
