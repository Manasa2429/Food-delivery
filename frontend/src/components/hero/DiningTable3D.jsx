import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createMarbleTableTexture, createWoodTableTexture } from '../../utils/foodTextures';
import FloatingDishPlatter from './dishes/FloatingDishPlatter';

/**
 * Luxury 3D Rotating Dining Table with Floating Dishes:
 * - Tabletop: Polished Italian Nero Marquina Marble or Teakwood with gold beveled rim
 * - Rotating Turntable carrying N floating 3D dishes with real food photography
 * - Centerpiece: Warm brass lantern casting flickering candlelight
 * - Table edge: Silver cutlery and crystal water goblets
 * - Automatic & scroll-driven rotation physics dampening
 */
export default function DiningTable3D({
  tableType = 'veg',
  dishes = [],
  activeIndex = 0,
  manualRotation = 0
}) {
  const tableGroupRef = useRef();
  const turntableRef = useRef();

  // Procedural PBR Table textures
  const marbleTexture = useMemo(() => createMarbleTableTexture(), []);
  const woodTexture = useMemo(() => createWoodTableTexture(), []);

  const tableTexture = tableType === 'veg' ? marbleTexture : woodTexture;
  const numDishes = dishes.length || 4;

  // Calculate target rotation angle to bring activeIndex to front (angle 0)
  const angleStep = (Math.PI * 2) / numDishes;
  const targetAngle = -activeIndex * angleStep + manualRotation;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (turntableRef.current) {
      // Smooth rotational dampening towards target dish angle
      turntableRef.current.rotation.y = THREE.MathUtils.damp(
        turntableRef.current.rotation.y,
        targetAngle,
        5,
        0.016
      );
    }

    if (tableGroupRef.current) {
      // Subtle organic floating bob
      tableGroupRef.current.position.y = -0.42 + Math.sin(t * 1.4) * 0.015;
    }
  });

  return (
    <group ref={tableGroupRef} position={[0, -0.42, 0]} scale={[1.15, 1.15, 1.15]}>
      {/* 1. LUXURY CIRCULAR DINING TABLETOP (Stationary base table) */}
      <group position={[0, 0, 0]}>
        {/* Main Table Top Disc */}
        <mesh receiveShadow castShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[1.42, 1.38, 0.06, 48]} />
          <meshStandardMaterial
            map={tableTexture}
            roughness={0.25}
            metalness={0.25}
            bumpMap={tableTexture}
            bumpScale={0.01}
          />
        </mesh>

        {/* Beveled Brass / Gold Outer Perimeter Rim */}
        <mesh position={[0, 0, 0]}>
          <torusGeometry args={[1.41, 0.024, 16, 48]} />
          <meshStandardMaterial
            color="#E7B96B" // Muted Luxury Gold Rim
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>

        {/* Table Column & Base Pedestal */}
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.16, 0.28, 0.85, 24]} />
          <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.88, 0]}>
          <cylinderGeometry args={[0.55, 0.62, 0.06, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>

      {/* 2. TABLE PERIMETER PLACE SETTINGS (Fine-dining cutlery & glassware) */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => {
        const rimRadius = 1.22;
        const px = Math.sin(angle) * rimRadius;
        const pz = Math.cos(angle) * rimRadius;

        return (
          <group key={i} position={[px, 0.035, pz]} rotation={[0, -angle, 0]}>
            {/* Elegant Silver Fork */}
            <mesh position={[-0.14, 0.005, 0]} rotation={[0, 0, 0]}>
              <boxGeometry args={[0.012, 0.005, 0.16]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Elegant Silver Knife */}
            <mesh position={[0.14, 0.005, 0]}>
              <boxGeometry args={[0.012, 0.005, 0.17]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Crystal Water Goblet */}
            <mesh position={[0.16, 0.06, -0.1]} castShadow>
              <cylinderGeometry args={[0.032, 0.022, 0.11, 16]} />
              <meshStandardMaterial
                color="#FFFFFF"
                metalness={0.1}
                roughness={0.05}
                transparent
                opacity={0.4}
              />
            </mesh>
          </group>
        );
      })}

      {/* 3. ROTATING LAZY SUSAN TURNTABLE DISC WITH FLOATING 3D DISH PLATTERS */}
      <group ref={turntableRef} position={[0, 0.032, 0]}>
        {/* Turntable Disc Platform */}
        <mesh receiveShadow position={[0, 0.005, 0]}>
          <cylinderGeometry args={[1.08, 1.06, 0.018, 48]} />
          <meshStandardMaterial map={tableTexture} roughness={0.3} metalness={0.2} />
        </mesh>

        {/* Brass Inner Bearing Trim */}
        <mesh position={[0, 0.012, 0]}>
          <torusGeometry args={[1.07, 0.012, 12, 48]} />
          <meshStandardMaterial color="#E7B96B" metalness={0.92} roughness={0.18} />
        </mesh>

        {/* CENTERPIECE: WARM BRASS CANDLELIGHT LANTERN */}
        <group position={[0, 0.015, 0]}>
          {/* Brass Lantern Base */}
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.08, 16]} />
            <meshStandardMaterial color="#E7B96B" metalness={0.92} roughness={0.2} />
          </mesh>

          {/* Glass Candle Shade */}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.12, 16]} />
            <meshStandardMaterial
              color="#FFFBEB"
              transparent
              opacity={0.45}
              roughness={0.1}
            />
          </mesh>

          {/* Flickering Warm Flame Light */}
          <pointLight
            position={[0, 0.12, 0]}
            color="#FFA726" // Warm candlelight
            intensity={2.8}
            distance={2.8}
          />
        </group>

        {/* 4. THE FLOATING 3D DISH PLATTERS STATIONED RADIALLY */}
        {dishes.map((dish, idx) => {
          const dishAngle = idx * angleStep;
          const isDishActive = idx === activeIndex;

          return (
            <FloatingDishPlatter
              key={dish.id || idx}
              dishIndex={idx}
              image={dish.image}
              name={dish.name}
              angle={dishAngle}
              radius={0.76}
              isActive={isDishActive}
            />
          );
        })}
      </group>
    </group>
  );
}
