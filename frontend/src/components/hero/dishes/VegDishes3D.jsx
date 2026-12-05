import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createDosaTexture,
  createBananaLeafTexture,
  createPooriTexture,
  createIdliTexture
} from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * 4 Iconic Vegetarian Dishes arranged on the Turntable:
 * - Angle 0 rad (0°): Mysore Masala Dosa with Melting Butter
 * - Angle PI/2 rad (90°): Golden Puffed Poori & Potato Saagu
 * - Angle PI rad (180°): Steaming Ghee Button Idli Platter
 * - Angle 3*PI/2 rad (270°): Crispy Medu Vada with Twin Chutneys
 * Radius from center of table: 0.72
 */
export default function VegDishes3D({ activeIndex = 0 }) {
  const dosaTexture = useMemo(() => createDosaTexture(), []);
  const bananaLeafTexture = useMemo(() => createBananaLeafTexture(), []);
  const pooriTexture = useMemo(() => createPooriTexture(), []);
  const idliTexture = useMemo(() => createIdliTexture(), []);

  const RADIUS = 0.76;

  return (
    <group>
      {/* ========================================================
          DISH 0 (Angle 0° - Front): MYSORE MASALA DOSA
         ======================================================== */}
      <group position={[Math.sin(0) * RADIUS, 0.04, Math.cos(0) * RADIUS]} rotation={[0, 0, 0]}>
        {/* Banana Leaf Placemat */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.56, 0.36]} />
          <meshStandardMaterial map={bananaLeafTexture} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>

        {/* Golden Rolled Dosa Cylinder */}
        <mesh position={[0, 0.052, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.44, 24, 1, true]} />
          <meshStandardMaterial
            map={dosaTexture}
            color="#D97706"
            roughness={0.55}
            bumpMap={dosaTexture}
            bumpScale={0.02}
          />
        </mesh>

        {/* Inner potato masala */}
        {[-0.22, 0.22].map((x, i) => (
          <mesh key={i} position={[x, 0.052, 0]}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial color="#EAB308" roughness={0.9} />
          </mesh>
        ))}

        {/* Melting Butter Cube */}
        <mesh position={[0, 0.108, 0]} castShadow>
          <boxGeometry args={[0.032, 0.024, 0.032]} />
          <meshStandardMaterial color="#FEFCE8" roughness={0.2} />
        </mesh>

        {/* Sambar Bowl */}
        <mesh position={[0.18, 0.028, 0.1]} castShadow>
          <cylinderGeometry args={[0.055, 0.04, 0.042, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[0.18, 0.045, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 16]} />
          <meshStandardMaterial color="#B45309" roughness={0.3} />
        </mesh>

        {/* Chutney Bowl */}
        <mesh position={[-0.18, 0.028, 0.1]} castShadow>
          <cylinderGeometry args={[0.055, 0.04, 0.042, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[-0.18, 0.045, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
        </mesh>

        {/* Active Steam */}
        {activeIndex === 0 && (
          <SteamParticles count={25} position={[0, 0.1, 0]} scale={0.5} intensity={1.2} />
        )}
      </group>

      {/* ========================================================
          DISH 1 (Angle 90° - Right): GOLDEN PUFFED POORI & SAAGU
         ======================================================== */}
      <group
        position={[Math.sin(Math.PI / 2) * RADIUS, 0.04, Math.cos(Math.PI / 2) * RADIUS]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        {/* White Ceramic Serving Plate */}
        <mesh position={[0, 0.01, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.02, 28]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.05} />
        </mesh>

        {/* 2 Golden Balloon Puffed Pooris */}
        <mesh position={[-0.06, 0.07, -0.02]} scale={[1, 0.58, 1]} castShadow>
          <sphereGeometry args={[0.13, 24, 16]} />
          <meshStandardMaterial
            map={pooriTexture}
            color="#D97706"
            roughness={0.65}
            bumpMap={pooriTexture}
            bumpScale={0.025}
          />
        </mesh>
        <mesh position={[0.08, 0.065, 0.04]} scale={[0.92, 0.52, 0.92]} castShadow>
          <sphereGeometry args={[0.12, 24, 16]} />
          <meshStandardMaterial map={pooriTexture} color="#B45309" roughness={0.65} />
        </mesh>

        {/* Potato Saagu Curry Bowl */}
        <mesh position={[0.02, 0.035, -0.16]} castShadow>
          <cylinderGeometry args={[0.075, 0.055, 0.048, 16]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.02, 0.056, -0.16]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.07, 16]} />
          <meshStandardMaterial color="#EAB308" roughness={0.6} /> {/* Spiced potato curry */}
        </mesh>

        {/* Active Steam */}
        {activeIndex === 1 && (
          <SteamParticles count={25} position={[0, 0.1, 0]} scale={0.5} intensity={1.2} />
        )}
      </group>

      {/* ========================================================
          DISH 2 (Angle 180° - Back): STEAMING GHEE BUTTON IDLIS
         ======================================================== */}
      <group
        position={[Math.sin(Math.PI) * RADIUS, 0.04, Math.cos(Math.PI) * RADIUS]}
        rotation={[0, -Math.PI, 0]}
      >
        {/* Banana Leaf on Plate */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.26, 24]} />
          <meshStandardMaterial map={bananaLeafTexture} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>

        {/* 4 Pearl White Pillowy Idlis */}
        {[
          [-0.09, -0.09],
          [0.09, -0.09],
          [-0.09, 0.09],
          [0.09, 0.09]
        ].map(([ix, iz], idx) => (
          <group key={idx} position={[ix, 0.035, iz]}>
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.065, 20, 16]} />
              <meshStandardMaterial
                map={idliTexture}
                color="#FFFFFF"
                roughness={0.8}
                metalness={0.02}
              />
            </mesh>
            {/* Golden Ghee Droplet */}
            <mesh position={[0, 0.058, 0]}>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.1} />
            </mesh>
            {/* Red Podi Specks */}
            <mesh position={[0.015, 0.065, 0.01]}>
              <sphereGeometry args={[0.005, 4, 4]} />
              <meshStandardMaterial color="#DC2626" />
            </mesh>
          </group>
        ))}

        {/* Center Sambar Katori */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.038, 0.04, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.045, 16]} />
          <meshStandardMaterial color="#B45309" roughness={0.4} />
        </mesh>

        {/* Active Steam */}
        {activeIndex === 2 && (
          <SteamParticles count={35} position={[0, 0.12, 0]} scale={0.6} intensity={1.5} />
        )}
      </group>

      {/* ========================================================
          DISH 3 (Angle 270° - Left): CRISPY MEDU VADA
         ======================================================== */}
      <group
        position={[Math.sin((3 * Math.PI) / 2) * RADIUS, 0.04, Math.cos((3 * Math.PI) / 2) * RADIUS]}
        rotation={[0, Math.PI / 2, 0]}
      >
        {/* Steel Plate */}
        <mesh position={[0, 0.01, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.018, 28]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* 2 Golden Crisp Vada Donut Rings */}
        <group position={[-0.06, 0.045, -0.02]} rotation={[Math.PI / 2, 0, 0.2]}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.075, 0.038, 16, 24]} />
            <meshStandardMaterial color="#B45309" roughness={0.8} />
          </mesh>
          {/* Black Peppercorns */}
          {[
            [0.06, 0.03, 0.02],
            [-0.05, -0.04, 0.02]
          ].map(([px, py, pz], i) => (
            <mesh key={i} position={[px, py, pz]}>
              <sphereGeometry args={[0.007, 6, 6]} />
              <meshStandardMaterial color="#0F172A" roughness={0.9} />
            </mesh>
          ))}
        </group>

        <group position={[0.08, 0.042, 0.03]} rotation={[Math.PI / 2, 0, -0.4]}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.07, 0.035, 16, 24]} />
            <meshStandardMaterial color="#D97706" roughness={0.8} />
          </mesh>
        </group>

        {/* Chutney Katoris */}
        <mesh position={[0.02, 0.028, -0.16]} castShadow>
          <cylinderGeometry args={[0.055, 0.04, 0.038, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[0.02, 0.045, -0.16]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
        </mesh>

        {/* Active Steam */}
        {activeIndex === 3 && (
          <SteamParticles count={20} position={[0, 0.08, 0]} scale={0.45} intensity={1.0} />
        )}
      </group>
    </group>
  );
}
