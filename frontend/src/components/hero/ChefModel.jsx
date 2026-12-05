import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Realistic Indian Executive Chef Component
 * Features articulated torso, arms, chef whites, dark apron with brass buckle,
 * toque hat, and procedural culinary arm/hand gestures synced to scroll progress.
 */
export default function ChefModel({ scrollProgress = 0 }) {
  const chefGroupRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();

  // Target X position of chef moving along the counter to active station
  // -1.8 (Dosa) -> -0.9 (Idli) -> 0.0 (Poori) -> 0.9 (Vada) -> 1.8 (Biryani)
  useFrame(({ clock }) => {
    if (!chefGroupRef.current) return;

    let targetX = -1.8;
    if (scrollProgress < 0.2) {
      targetX = -1.8;
    } else if (scrollProgress < 0.4) {
      const p = (scrollProgress - 0.2) / 0.2;
      targetX = THREE.MathUtils.lerp(-1.8, -0.9, p);
    } else if (scrollProgress < 0.6) {
      const p = (scrollProgress - 0.4) / 0.2;
      targetX = THREE.MathUtils.lerp(-0.9, 0.0, p);
    } else if (scrollProgress < 0.8) {
      const p = (scrollProgress - 0.6) / 0.2;
      targetX = THREE.MathUtils.lerp(0.0, 0.9, p);
    } else {
      const p = (scrollProgress - 0.8) / 0.2;
      targetX = THREE.MathUtils.lerp(0.9, 1.8, p);
    }

    // Smooth dampening towards target station
    chefGroupRef.current.position.x = THREE.MathUtils.damp(
      chefGroupRef.current.position.x,
      targetX,
      6,
      0.016
    );

    const t = clock.getElapsedTime();

    // Natural breathing motion
    chefGroupRef.current.position.y = 0.9 + Math.sin(t * 1.5) * 0.008;

    // Subtle head tracking towards counter active point
    if (headRef.current) {
      headRef.current.rotation.x = 0.22 + Math.sin(t * 1.2) * 0.02; // Looking down at food
      headRef.current.rotation.y = Math.sin(t * 0.8) * 0.04;
    }

    // Dynamic arm movements depending on cooking action
    if (rightArmRef.current && leftArmRef.current) {
      if (scrollProgress < 0.2) {
        // Dosa scene: Spiral stirring/spreading motion
        rightArmRef.current.rotation.x = -0.65 + Math.sin(t * 6) * 0.15;
        rightArmRef.current.rotation.z = 0.25 + Math.cos(t * 6) * 0.18;
        leftArmRef.current.rotation.x = -0.45;
        leftArmRef.current.rotation.z = -0.2;
      } else if (scrollProgress < 0.4) {
        // Idli scene: Lifting steamer lid / placing idlis
        rightArmRef.current.rotation.x = -0.8 + Math.sin(t * 2) * 0.1;
        leftArmRef.current.rotation.x = -0.75 + Math.sin(t * 2) * 0.1;
      } else if (scrollProgress < 0.6) {
        // Poori scene: Rolling and dipping with skimmer
        rightArmRef.current.rotation.x = -0.7 + Math.sin(t * 3.5) * 0.12;
        leftArmRef.current.rotation.x = -0.5;
      } else if (scrollProgress < 0.8) {
        // Vada scene: Hand shaping and drop
        rightArmRef.current.rotation.x = -0.6 + Math.sin(t * 4) * 0.08;
        leftArmRef.current.rotation.x = -0.55;
      } else {
        // Biryani scene: Grand sprinkle and presentation
        rightArmRef.current.rotation.x = -0.85 + Math.sin(t * 2.5) * 0.2;
        rightArmRef.current.rotation.z = 0.35 + Math.sin(t * 2.5) * 0.1;
        leftArmRef.current.rotation.x = -0.6;
      }
    }
  });

  return (
    <group ref={chefGroupRef} position={[-1.8, 0.9, -0.65]} scale={[1.05, 1.05, 1.05]}>
      {/* Torso / Chef Double-Breasted Jacket */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.72, 16]} />
        <meshStandardMaterial
          color="#F8FAFC" // Crisp White Chef Jacket
          roughness={0.45}
          metalness={0.05}
        />
      </mesh>

      {/* Dark Charcoal Apron Wrap with Tangerine Accent Stitch */}
      <mesh position={[0, 0.4, 0.04]} castShadow>
        <cylinderGeometry args={[0.27, 0.29, 0.5, 16, 1, false, -Math.PI / 2.2, Math.PI * 0.9]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Apron Strap with Muted Gold Buckle */}
      <mesh position={[0, 0.65, 0.16]}>
        <boxGeometry args={[0.07, 0.04, 0.02]} />
        <meshStandardMaterial color="#E7B96B" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Jacket Black Double Buttons */}
      {[-0.06, 0.06].map((x, colIdx) =>
        [0.45, 0.55, 0.65, 0.75].map((y, rowIdx) => (
          <mesh key={`${colIdx}-${rowIdx}`} position={[x, y, 0.265]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#0F172A" metalness={0.5} roughness={0.3} />
          </mesh>
        ))
      )}

      {/* Neck & Head Group */}
      <group ref={headRef} position={[0, 0.98, 0]}>
        {/* Neck */}
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.1, 0.12, 14]} />
          <meshStandardMaterial color="#A36B48" roughness={0.65} /> {/* Warm South Asian skin tone */}
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.14, 0.03]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#A36B48" roughness={0.65} />
        </mesh>

        {/* Traditional White Chef Toque (Hat) */}
        <group position={[0, 0.26, 0.02]}>
          {/* Hat Base Band */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.08, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
          {/* Pleated Mushroom Top */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.14, 0.22, 16]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Left Shoulder & Arm */}
      <group ref={leftArmRef} position={[-0.32, 0.85, 0]}>
        {/* Upper Arm Sleeve */}
        <mesh position={[-0.08, -0.16, 0]} rotation={[0, 0, 0.2]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.32, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
        </mesh>
        {/* Forearm & Hand */}
        <mesh position={[-0.14, -0.42, 0.15]} rotation={[-0.6, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.3, 12]} />
          <meshStandardMaterial color="#A36B48" roughness={0.65} />
        </mesh>
        {/* Chef Spatula in Left Hand */}
        <mesh position={[-0.16, -0.56, 0.28]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.025, 0.28, 0.008]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Right Shoulder & Arm (Primary Cooking Arm) */}
      <group ref={rightArmRef} position={[0.32, 0.85, 0]}>
        {/* Upper Arm Sleeve */}
        <mesh position={[0.08, -0.16, 0]} rotation={[0, 0, -0.2]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.32, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
        </mesh>
        {/* Forearm & Hand */}
        <mesh position={[0.14, -0.42, 0.18]} rotation={[-0.7, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.3, 12]} />
          <meshStandardMaterial color="#A36B48" roughness={0.65} />
        </mesh>
        {/* Cooking Spoon / Ladle in Right Hand */}
        <group position={[0.18, -0.56, 0.32]} rotation={[-0.5, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.008, 0.008, 0.32, 8]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <sphereGeometry args={[0.045, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
