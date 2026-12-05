import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createDosaTexture, createBananaLeafTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 2: Mysore Masala Dosa
 * User requirement: "on the dosa it should put some masala and it has some chutney on it, and scroll that dosa."
 * Duration: 4.5s
 */
export default function DosaRollScene({ progress = 0 }) {
  const time = progress * 4.5;

  const dosaTexture = useMemo(() => createDosaTexture(), []);
  const bananaLeafTexture = useMemo(() => createBananaLeafTexture(), []);

  // Chutney smear progress (0.6s -> 1.8s)
  const chutneyP = Math.min(Math.max((time - 0.6) / 1.1, 0), 1.0);
  const chutneyScaleZ = Math.sin(chutneyP * Math.PI * 0.5);

  // Masala drop calculation (1.6s -> 2.4s)
  let masalaY = 0.9;
  let masalaScale = 0;
  if (time >= 1.6) {
    const elapsed = time - 1.6;
    if (elapsed < 0.35) {
      const dropP = elapsed / 0.35;
      masalaY = 0.9 - Math.pow(dropP, 2) * 0.86;
      masalaScale = 0.7 + dropP * 0.3;
    } else if (elapsed < 0.5) {
      // Squash
      const sq = Math.sin(((elapsed - 0.35) / 0.15) * Math.PI) * 0.2;
      masalaY = 0.04 - sq * 0.01;
      masalaScale = 1.0 + sq * 0.2;
    } else {
      masalaY = 0.04;
      masalaScale = 1.0;
    }
  }

  // Dosa scroll / roll progress (2.3s -> 3.5s)
  const rollP = Math.min(Math.max((time - 2.3) / 1.2, 0), 1.0);
  const rollSmooth = Math.sin(rollP * Math.PI * 0.5);

  // Butter drop & slide (3.2s -> 4.5s)
  let butterY = 0.6;
  let butterVisible = false;
  let butterSlideX = 0;
  let butterSquash = 1;
  if (time >= 3.2) {
    butterVisible = true;
    const elapsed = time - 3.2;
    if (elapsed < 0.3) {
      const bP = elapsed / 0.3;
      butterY = 0.6 - Math.pow(bP, 2) * 0.48;
    } else {
      butterY = 0.12;
      // Start melting and sliding along curvature
      const meltElapsed = elapsed - 0.3;
      butterSquash = Math.max(0.4, 1.0 - meltElapsed * 0.45);
      butterSlideX = Math.sin(Math.min(meltElapsed / 0.8, 1.0) * Math.PI * 0.5) * 0.04;
    }
  }

  return (
    <group position={[0, -0.08, 0]}>
      {/* 1. OVAL PLATTER WITH BANANA LEAF */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.52, 0.48, 0.025, 40]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.15} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <torusGeometry args={[0.51, 0.012, 12, 40]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.49, 40]} />
          <meshStandardMaterial map={bananaLeafTexture} roughness={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 2. FLAT DOSA CREPE (VISIBLE DURING SPREADING & CHUTNEY / MASALA ADDITION) */}
      {rollSmooth < 0.98 && (
        <group
          position={[0, 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1 - rollSmooth * 0.75, 1, 1]}
        >
          <mesh receiveShadow castShadow>
            <circleGeometry args={[0.38, 36]} />
            <meshStandardMaterial
              map={dosaTexture}
              roughness={0.65}
              metalness={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Red Chutney Smear along center */}
          {chutneyP > 0 && (
            <mesh position={[0, 0, 0.003]} scale={[1, chutneyScaleZ, 1]}>
              <planeGeometry args={[0.16, 0.5]} />
              <meshStandardMaterial
                color="#DC2626"
                roughness={0.4}
                metalness={0.1}
                transparent
                opacity={Math.min(chutneyP * 1.5, 0.95)}
              />
            </mesh>
          )}

          {/* Yellow Potato Masala dollop before roll */}
          {masalaScale > 0 && (
            <group position={[0, 0, masalaY]} scale={masalaScale}>
              <mesh position={[0, 0, 0]} castShadow>
                <sphereGeometry args={[0.07, 16, 12]} />
                <meshStandardMaterial color="#EAB308" roughness={0.7} />
              </mesh>
              {/* Curry leaf & mustard seeds flecks */}
              <mesh position={[0.02, 0.03, 0.04]} rotation={[0.2, 0.5, 0]}>
                <boxGeometry args={[0.03, 0.005, 0.015]} />
                <meshStandardMaterial color="#166534" roughness={0.5} />
              </mesh>
              <mesh position={[-0.03, -0.01, 0.05]}>
                <sphereGeometry args={[0.006, 8, 8]} />
                <meshStandardMaterial color="#18181B" roughness={0.3} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* 3. ROLLED CRISP CYLINDRICAL DOSA (APPEARS AS IT SCROLLS UP) */}
      {rollSmooth > 0.02 && (
        <group
          position={[0, 0.02 + rollSmooth * 0.04, 0]}
          scale={[rollSmooth, rollSmooth, 1]}
        >
          {/* Main crispy cylinder */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.065, 0.065, 0.65, 32, 1, true]} />
            <meshStandardMaterial
              map={dosaTexture}
              roughness={0.58}
              metalness={0.08}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Spiral inner end caps revealing red chutney & masala layers */}
          <mesh position={[-0.325, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <circleGeometry args={[0.063, 24]} />
            <meshStandardMaterial color="#EAB308" roughness={0.8} />
          </mesh>
          <mesh position={[-0.326, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <ringGeometry args={[0.04, 0.055, 24]} />
            <meshStandardMaterial color="#DC2626" roughness={0.5} />
          </mesh>
          <mesh position={[0.325, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.063, 24]} />
            <meshStandardMaterial color="#EAB308" roughness={0.8} />
          </mesh>
          <mesh position={[0.326, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <ringGeometry args={[0.04, 0.055, 24]} />
            <meshStandardMaterial color="#DC2626" roughness={0.5} />
          </mesh>

          {/* Butter Cube (Makkhan) dropping and melting on top of the roll */}
          {butterVisible && (
            <group position={[butterSlideX, butterY, 0]}>
              <mesh
                scale={[1.1, butterSquash, 1.1]}
                position={[0, 0, 0]}
                castShadow
              >
                <boxGeometry args={[0.038, 0.032, 0.038]} />
                <meshStandardMaterial
                  color="#FEF9C3"
                  roughness={0.25}
                  metalness={0.05}
                />
              </mesh>
              {/* Glossy melted butter pool streak on cylinder */}
              {butterSquash < 0.9 && (
                <mesh position={[0, -0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ellipseCurve args={[0, 0, 0.03, 0.05, 0, 2 * Math.PI]} />
                  <planeGeometry args={[0.06, 0.08]} />
                  <meshStandardMaterial
                    color="#FDE047"
                    roughness={0.1}
                    metalness={0.2}
                    transparent
                    opacity={0.8}
                  />
                </mesh>
              )}
            </group>
          )}

          {/* Hot rising steam from freshly rolled dosa */}
          <SteamParticles position={[0, 0.1, 0]} count={40} scale={0.7} intensity={0.9} />
        </group>
      )}

      {/* 4. ACCOMPANIMENTS: THREE TRADITIONAL STEEL KATORIS */}
      {/* Coconut Chutney Katori */}
      <group position={[0.26, 0.02, -0.22]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.05, 0.04, 24]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.062, 24]} />
          <meshStandardMaterial color="#FDFBF7" roughness={0.6} />
        </mesh>
        {/* Green coriander & mustard seed tempering */}
        <mesh position={[0.01, 0.02, 0.01]}>
          <sphereGeometry args={[0.005, 6, 6]} />
          <meshStandardMaterial color="#166534" />
        </mesh>
      </group>

      {/* Spicy Red Tomato Chutney Katori */}
      <group position={[0.0, 0.02, -0.28]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.05, 0.04, 24]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.062, 24]} />
          <meshStandardMaterial color="#EA580C" roughness={0.4} />
        </mesh>
      </group>

      {/* Hot Lentil Sambar Katori */}
      <group position={[-0.26, 0.02, -0.22]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.05, 0.04, 24]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.062, 24]} />
          <meshStandardMaterial color="#C2410C" roughness={0.3} metalness={0.1} />
        </mesh>
        <SteamParticles position={[0, 0.04, 0]} count={15} scale={0.4} intensity={0.6} />
      </group>
    </group>
  );
}
