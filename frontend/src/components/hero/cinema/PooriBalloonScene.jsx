import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createPooriTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 4: Golden Balloon Poori
 * User requirement: Dynamic poori balloon inflation and presentation.
 * Duration: 4.5s
 */
export default function PooriBalloonScene({ progress = 0 }) {
  const time = progress * 4.5;

  const pooriTexture = useMemo(() => createPooriTexture(), []);

  // Dough drop into kadai oil (0.0s -> 0.8s)
  let doughY = 0.7;
  let doughScaleY = 0.03;
  let doughScaleXZ = 0.75;
  if (time < 0.6) {
    const p = time / 0.6;
    doughY = 0.7 - Math.pow(p, 2) * 0.62; // lands at y = 0.08 in oil
  } else {
    doughY = 0.08;
  }

  // Balloon inflation progress (0.8s -> 2.2s)
  let inflateP = 0;
  if (time >= 0.8 && time < 2.3) {
    inflateP = Math.sin(((time - 0.8) / 1.5) * (Math.PI * 0.5));
  } else if (time >= 2.3) {
    inflateP = 1.0;
  }

  // Skimmer lift & move to thali (2.3s -> 3.6s)
  let pooriY = doughY;
  let pooriX = 0;
  let skimmerVisible = false;
  let skimmerY = -0.05;
  let skimmerX = 0;

  if (time >= 2.3 && time < 3.5) {
    skimmerVisible = true;
    const liftP = (time - 2.3) / 1.2;
    // Parabolic arc from kadai (left-ish) to serving platter (center)
    const arc = Math.sin(liftP * Math.PI);
    pooriY = 0.08 + arc * 0.22;
    pooriX = Math.sin(liftP * Math.PI * 0.5) * 0.08;
    skimmerY = pooriY - 0.04;
    skimmerX = pooriX;
  } else if (time >= 3.5) {
    // Settled on thali
    pooriY = 0.06;
    pooriX = 0.08;
    skimmerVisible = false;
  }

  // Current balloon thickness
  const balloonScaleY = 0.03 + inflateP * 0.68;
  const balloonScaleXZ = 0.75 + inflateP * 0.25;

  return (
    <group position={[0, -0.07, 0]}>
      {/* 1. TRADITIONAL HEAVY IRON KADAI / SERVING THALI */}
      <group position={[-0.05, 0, 0]}>
        {/* Stainless Steel / Brass Thali Base */}
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.48, 0.44, 0.024, 36]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0.012, 0]}>
          <torusGeometry args={[0.47, 0.012, 12, 36]} />
          <meshStandardMaterial color="#D97706" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* 2. THE DYNAMIC BALLOON POORI (DROPS, INFLATES, SOARS) */}
      <group
        position={[pooriX, pooriY, 0]}
        scale={[balloonScaleXZ, balloonScaleY, balloonScaleXZ]}
      >
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.2, 32, 24]} />
          <meshStandardMaterial
            map={pooriTexture}
            roughness={0.52}
            metalness={0.06}
          />
        </mesh>
        {/* Crispy golden rim ridge */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.198, 0.014, 12, 32]} />
          <meshStandardMaterial color="#B45309" roughness={0.65} />
        </mesh>
      </group>

      {/* 3. A SECOND PUFFED GOLDEN POORI (ALREADY CRISPLY RESTING ON THALI) */}
      <group position={[-0.14, 0.055, 0.08]} scale={[0.88, 0.58, 0.88]} rotation={[0.1, 0.3, -0.05]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.18, 28, 20]} />
          <meshStandardMaterial
            map={pooriTexture}
            roughness={0.55}
            metalness={0.06}
          />
        </mesh>
      </group>

      {/* 4. PERFORATED BRASS SKIMMER (JHARA) */}
      {skimmerVisible && (
        <group position={[skimmerX, skimmerY, 0]} rotation={[0.2, 0, 0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.21, 0.2, 0.01, 24]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Long brass handle */}
          <mesh position={[0.28, 0.06, 0]} rotation={[0, 0, 0.3]}>
            <cylinderGeometry args={[0.01, 0.012, 0.38, 12]} />
            <meshStandardMaterial color="#D97706" metalness={0.88} roughness={0.25} />
          </mesh>
        </group>
      )}

      {/* 5. ACCOMPANIMENTS: STEAMING BOWL OF POTATO SAAGU / BHAJI */}
      <group position={[-0.16, 0.03, -0.2]}>
        {/* Brass Katori */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.085, 0.065, 0.045, 24]} />
          <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Yellow Spiced Potato Saagu Gravy */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.082, 24]} />
          <meshStandardMaterial color="#CA8A04" roughness={0.4} />
        </mesh>
        {/* Potato cubes & green chilies */}
        <mesh position={[0.02, 0.023, 0.01]}>
          <boxGeometry args={[0.02, 0.012, 0.02]} />
          <meshStandardMaterial color="#FDE047" roughness={0.5} />
        </mesh>
        <mesh position={[-0.02, 0.023, -0.015]} rotation={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.022, 6]} />
          <meshStandardMaterial color="#16A34A" />
        </mesh>
        {/* Steam from hot saagu */}
        <SteamParticles position={[0, 0.05, 0]} count={20} scale={0.5} intensity={0.8} />
      </group>

      {/* Onion-Tomato-Chili pickle bowl */}
      <group position={[0.2, 0.03, -0.16]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.05, 0.035, 20]} />
          <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.062, 20]} />
          <meshStandardMaterial color="#DC2626" roughness={0.35} />
        </mesh>
      </group>

      {/* Ambient poori steam */}
      <SteamParticles position={[0.08, 0.14, 0]} count={25} scale={0.6} intensity={0.7} />
    </group>
  );
}
