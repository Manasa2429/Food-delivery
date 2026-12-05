import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createVadaTexture, createSambarTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 6: Golden Medu Vada Sambar Splash
 * User requirement: Dynamic cooking/food action with realistic fluid splash & effects.
 * Duration: 4.5s
 */
export default function VadaSplashScene({ progress = 0 }) {
  const time = progress * 4.5;

  const vadaTexture = useMemo(() => createVadaTexture(), []);
  const sambarTexture = useMemo(() => createSambarTexture(), []);

  // Pre-generate 18 splash droplets
  const splashDroplets = useMemo(() => {
    const list = [];
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 0.14 + Math.random() * 0.12;
      const height = 0.12 + Math.random() * 0.15;
      list.push({
        x: Math.cos(angle) * dist,
        z: Math.sin(angle) * dist,
        height,
        size: 0.006 + Math.random() * 0.008
      });
    }
    return list;
  }, []);

  // Vada #1 drop calculation (0.8s -> 1.5s)
  let vada1Y = 0.9;
  let vada1ScaleY = 1.0;
  let vada1ScaleXZ = 1.0;
  let splashProgress = 0; // 0 to 1

  if (time < 0.8) {
    vada1Y = 0.9;
  } else if (time < 1.3) {
    const p = (time - 0.8) / 0.5;
    vada1Y = 0.9 - Math.pow(p, 2) * 0.84; // lands at y = 0.06
    vada1ScaleY = 1.1;
    vada1ScaleXZ = 0.95;
  } else if (time < 1.5) {
    // Impact squash & plunge
    const sqP = (time - 1.3) / 0.2;
    const sq = Math.sin(sqP * Math.PI) * 0.25;
    vada1Y = 0.05 - sq * 0.02;
    vada1ScaleY = 1.0 - sq;
    vada1ScaleXZ = 1.0 + sq * 0.4;
    splashProgress = sqP;
  } else if (time < 2.5) {
    // Settled in sambar while splash crown arcs and falls
    vada1Y = 0.05;
    vada1ScaleY = 1.0;
    vada1ScaleXZ = 1.0;
    splashProgress = Math.max(0, 1.0 - (time - 1.5) / 1.0);
  } else {
    vada1Y = 0.05;
    splashProgress = 0;
  }

  // Chutney dollop landing on top (2.6s -> 3.3s)
  let chutneyY = 0.6;
  let chutneyScale = 0;
  if (time >= 2.6) {
    const elapsed = time - 2.6;
    if (elapsed < 0.35) {
      const p = elapsed / 0.35;
      chutneyY = 0.6 - Math.pow(p, 2) * 0.47;
      chutneyScale = p * 0.8;
    } else {
      chutneyY = 0.13;
      chutneyScale = 1.0;
    }
  }

  return (
    <group position={[0, -0.06, 0]}>
      {/* 1. CERAMIC SAMBAR BOWL */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.3, 0.2, 0.12, 36]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.12} metalness={0.05} />
        </mesh>
        {/* Golden rim on bowl */}
        <mesh position={[0, 0.12, 0]}>
          <torusGeometry args={[0.298, 0.012, 12, 36]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Hot Sambar Broth liquid surface */}
        <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.285, 36]} />
          <meshStandardMaterial
            map={sambarTexture}
            roughness={0.2}
            metalness={0.15}
          />
        </mesh>
      </group>

      {/* 2. THE CRISPY MEDU VADA (DROPPING & SPLASHING) */}
      {time >= 0.8 && (
        <group
          position={[0, vada1Y, 0]}
          scale={[vada1ScaleXZ, vada1ScaleY, vada1ScaleXZ]}
          rotation={[0.3, 0.2, 0]}
        >
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.11, 0.055, 20, 36]} />
            <meshStandardMaterial
              map={vadaTexture}
              roughness={0.58}
              metalness={0.08}
            />
          </mesh>
        </group>
      )}

      {/* 3. A SECOND CRISPY MEDU VADA (LEANING ALONGSIDE IN THE SAMBAR) */}
      <group
        position={[-0.12, 0.085, -0.06]}
        rotation={[-0.4, 0.5, 0.6]}
        scale={[0.9, 0.9, 0.9]}
      >
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.11, 0.055, 20, 36]} />
          <meshStandardMaterial
            map={vadaTexture}
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>
      </group>

      {/* 4. DYNAMIC SAMBAR SPLASH CROWN & DROPLETS */}
      {splashProgress > 0 && (
        <group position={[0, 0.11, 0]}>
          {/* Expanding ripple ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.1, 0.1 + (1 - splashProgress) * 0.12, 24]} />
            <meshStandardMaterial
              color="#FBBF24"
              roughness={0.2}
              transparent
              opacity={splashProgress * 0.7}
            />
          </mesh>
          {/* Flying sambar droplets */}
          {splashDroplets.map((drop, idx) => {
            const curY = Math.sin(splashProgress * Math.PI) * drop.height;
            const curX = drop.x * (1 + (1 - splashProgress) * 0.6);
            const curZ = drop.z * (1 + (1 - splashProgress) * 0.6);

            return (
              <mesh key={idx} position={[curX, curY, curZ]}>
                <sphereGeometry args={[drop.size, 8, 8]} />
                <meshStandardMaterial color="#EA580C" roughness={0.2} metalness={0.1} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 5. FRESH COCONUT CHUTNEY DOLLOP ON VADA CROWN */}
      {chutneyScale > 0 && (
        <group position={[0.02, chutneyY, 0.02]} scale={chutneyScale}>
          <mesh castShadow>
            <sphereGeometry args={[0.038, 16, 12]} />
            <meshStandardMaterial color="#FDFBF7" roughness={0.45} />
          </mesh>
          {/* Mustard seed & green chili dot */}
          <mesh position={[0.008, 0.02, 0.008]}>
            <sphereGeometry args={[0.005, 6, 6]} />
            <meshStandardMaterial color="#18181B" />
          </mesh>
          <mesh position={[-0.01, 0.018, -0.008]}>
            <boxGeometry args={[0.014, 0.004, 0.006]} />
            <meshStandardMaterial color="#16A34A" />
          </mesh>
        </group>
      )}

      {/* 6. STEAM RISING FROM PIPING HOT SAMBAR */}
      <SteamParticles position={[0, 0.18, 0]} count={40} scale={0.7} intensity={1.0} />
    </group>
  );
}
