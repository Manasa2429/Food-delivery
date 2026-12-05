import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createBiryaniTexture } from '../../../utils/foodTextures';
import SteamParticles from '../SteamParticles';

/**
 * Scene 3: Royal Dum Biryani Burst / Jump
 * User requirement: "If it is like a biryani, the biryani jumps from a bowl like that."
 * Duration: 4.5s
 */
export default function BiryaniJumpScene({ progress = 0 }) {
  const time = progress * 4.5;

  const biryaniTexture = useMemo(() => createBiryaniTexture(), []);

  // Pre-calculate 45 floating rice grains, spices, onions, and mint leaves
  const jumpingElements = useMemo(() => {
    const list = [];
    for (let i = 0; i < 45; i++) {
      const angle = (i / 45) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const radius = 0.05 + Math.random() * 0.16;
      const peakHeight = 0.22 + Math.random() * 0.28; // how high it jumps
      const rotSpeedX = (Math.random() - 0.5) * 6;
      const rotSpeedY = (Math.random() - 0.5) * 6;

      let type = 'rice_saffron';
      if (i % 6 === 0) type = 'mint';
      else if (i % 5 === 0) type = 'birista'; // fried onion
      else if (i % 9 === 0) type = 'clove';
      else if (i % 12 === 0) type = 'cardamom';
      else if (i % 2 === 0) type = 'rice_white';

      list.push({
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        peakHeight,
        rotSpeedX,
        rotSpeedY,
        type,
        size: type === 'mint' ? 0.022 : type === 'birista' ? 0.025 : 0.009
      });
    }
    return list;
  }, []);

  // Lid lift timing (0.0s -> 1.2s)
  let lidY = 0.16;
  let lidRotZ = 0;
  let lidOpacity = 1.0;
  if (time < 1.0) {
    const p = time / 1.0;
    lidY = 0.16 + Math.pow(p, 2) * 0.4;
    lidRotZ = p * 0.35;
    lidOpacity = 1.0 - Math.max(0, (p - 0.7) / 0.3);
  } else {
    lidOpacity = 0; // lid moves out of view after reveal
  }

  // Jump motion timing (1.0s -> 3.2s)
  // 1.0s to 2.1s is ascent, 2.1s to 3.2s is descent and landing
  let jumpProgress = 0;
  let mainJumpY = 0;
  let drumstickJumpY = 0;
  let drumstickRotX = 0;
  let drumstickRotY = 0;

  if (time >= 1.0 && time <= 3.4) {
    const elapsed = time - 1.0;
    const norm = elapsed / 2.2; // 0 to 1
    // Parabolic arc: sin(norm * PI)
    jumpProgress = Math.sin(norm * Math.PI);
    mainJumpY = jumpProgress * 0.18;
    drumstickJumpY = jumpProgress * 0.32;
    drumstickRotX = norm * Math.PI * 1.5;
    drumstickRotY = norm * Math.PI * 2.0;
  } else if (time > 3.4 && time <= 3.8) {
    // Settle bounce
    const settleP = (time - 3.4) / 0.4;
    mainJumpY = Math.sin(settleP * Math.PI) * 0.02;
    drumstickJumpY = 0;
  }

  return (
    <group position={[0, -0.06, 0]}>
      {/* 1. ROYAL CLAY HANDI (TERRACOTTA DUM POT) */}
      <group position={[0, 0, 0]}>
        {/* Pot Base */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.26, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.7]} />
          <meshStandardMaterial
            color="#8B4513"
            roughness={0.75}
            metalness={0.08}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Terracotta Neck & Rim */}
        <mesh position={[0, 0.155, 0]}>
          <torusGeometry args={[0.22, 0.022, 16, 36]} />
          <meshStandardMaterial color="#A0522D" roughness={0.7} />
        </mesh>
        {/* Brass Handles */}
        <mesh position={[0.24, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.038, 0.008, 12, 24]} />
          <meshStandardMaterial color="#D97706" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[-0.24, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.038, 0.008, 12, 24]} />
          <meshStandardMaterial color="#D97706" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* 2. CLAY DUM LID (LIFTS OFF AT START) */}
      {lidOpacity > 0 && (
        <group position={[0, lidY, 0]} rotation={[0, 0, lidRotZ]}>
          <mesh castShadow>
            <coneGeometry args={[0.22, 0.09, 32]} />
            <meshStandardMaterial
              color="#A0522D"
              roughness={0.75}
              transparent
              opacity={lidOpacity}
            />
          </mesh>
          <mesh position={[0, 0.055, 0]}>
            <sphereGeometry args={[0.022, 16, 16]} />
            <meshStandardMaterial
              color="#8B4513"
              roughness={0.7}
              transparent
              opacity={lidOpacity}
            />
          </mesh>
        </group>
      )}

      {/* 3. BIRYANI MOUND IN POT (LIFTS AND JUMPS) */}
      <group position={[0, 0.11 + mainJumpY, 0]}>
        {/* Mound of Saffron & White Basmati Rice */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.21, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          <meshStandardMaterial
            map={biryaniTexture}
            roughness={0.65}
            metalness={0.05}
          />
        </mesh>

        {/* TENDER SPICED ROASTED CHICKEN DRUMSTICK (TUMBLES IN AIR DURING JUMP) */}
        <group
          position={[0, 0.05 + drumstickJumpY, 0]}
          rotation={[drumstickRotX, drumstickRotY, 0.3]}
        >
          {/* Meat head */}
          <mesh castShadow>
            <sphereGeometry args={[0.055, 20, 16]} />
            <meshStandardMaterial
              color="#831843"
              roughness={0.55}
              metalness={0.12}
            />
          </mesh>
          {/* Bone shank */}
          <mesh position={[0.06, -0.02, 0]} rotation={[0, 0, -0.7]}>
            <cylinderGeometry args={[0.012, 0.014, 0.09, 14]} />
            <meshStandardMaterial color="#FEF3C7" roughness={0.4} />
          </mesh>
          {/* Bone knuckle */}
          <mesh position={[0.095, -0.055, 0]}>
            <sphereGeometry args={[0.016, 12, 12]} />
            <meshStandardMaterial color="#FEF3C7" roughness={0.4} />
          </mesh>
          {/* Roasted spice glaze & charred edges */}
          <mesh position={[-0.01, 0.01, 0.02]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#991B1B" roughness={0.45} />
          </mesh>
        </group>

        {/* Whole Boiled Egg slice */}
        <group position={[-0.09, 0.03, 0.07]} rotation={[0.4, 0.3, 0]}>
          <mesh>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <sphereGeometry args={[0.018, 14, 14]} />
            <meshStandardMaterial color="#FBBF24" roughness={0.5} />
          </mesh>
        </group>

        {/* 4. DISPERSED JUMPING GRAINS, ONIONS & MINT IN MID-AIR */}
        {jumpProgress > 0.05 &&
          jumpingElements.map((elem, idx) => {
            const curY = jumpProgress * elem.peakHeight;
            const curRot = jumpProgress * elem.rotSpeedX;

            return (
              <group
                key={idx}
                position={[elem.x * (1 + jumpProgress * 0.4), curY, elem.z * (1 + jumpProgress * 0.4)]}
                rotation={[curRot, curRot * 1.2, 0]}
              >
                {elem.type === 'mint' && (
                  <mesh>
                    <boxGeometry args={[elem.size, 0.003, elem.size * 1.5]} />
                    <meshStandardMaterial color="#15803D" roughness={0.4} />
                  </mesh>
                )}
                {elem.type === 'birista' && (
                  <mesh>
                    <cylinderGeometry args={[0.004, 0.004, elem.size, 6]} />
                    <meshStandardMaterial color="#78350F" roughness={0.5} />
                  </mesh>
                )}
                {elem.type === 'clove' && (
                  <mesh>
                    <cylinderGeometry args={[0.003, 0.004, 0.016, 6]} />
                    <meshStandardMaterial color="#1C1917" roughness={0.6} />
                  </mesh>
                )}
                {elem.type === 'cardamom' && (
                  <mesh>
                    <sphereGeometry args={[0.007, 8, 8]} />
                    <meshStandardMaterial color="#4D7C0F" roughness={0.5} />
                  </mesh>
                )}
                {elem.type.startsWith('rice') && (
                  <mesh>
                    <sphereGeometry args={[0.004, 6, 6]} />
                    <meshStandardMaterial
                      color={elem.type === 'rice_saffron' ? '#F59E0B' : '#FEF9C3'}
                      roughness={0.3}
                    />
                  </mesh>
                )}
              </group>
            );
          })}
      </group>

      {/* 5. AROMATIC SPICE STEAM RISING FROM HOT BIRYANI */}
      <SteamParticles position={[0, 0.22, 0]} count={45} scale={0.8} intensity={1.1} />

      {/* 6. ACCOMPANIMENTS: BOWL OF CHILLED RAITA & LEMON SLICE */}
      <group position={[0.28, 0.03, 0.16]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.075, 0.055, 0.045, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.15} />
        </mesh>
        {/* Raita yogurt surface */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.072, 24]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
        </mesh>
        {/* Pomegranate jewels in raita */}
        <mesh position={[0.02, 0.022, 0.01]}>
          <sphereGeometry args={[0.006, 6, 6]} />
          <meshStandardMaterial color="#BE123C" roughness={0.2} />
        </mesh>
        <mesh position={[-0.02, 0.022, -0.015]}>
          <sphereGeometry args={[0.005, 6, 6]} />
          <meshStandardMaterial color="#BE123C" roughness={0.2} />
        </mesh>
        {/* Sliced cucumber cube */}
        <mesh position={[0.01, 0.022, -0.02]}>
          <boxGeometry args={[0.012, 0.005, 0.012]} />
          <meshStandardMaterial color="#86EFAC" roughness={0.4} />
        </mesh>
      </group>

      {/* Fresh lemon wedge */}
      <group position={[-0.26, 0.015, 0.18]} rotation={[0, 0.6, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.02, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#FACC15" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
