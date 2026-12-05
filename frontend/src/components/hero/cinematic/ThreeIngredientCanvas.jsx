import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Procedural 3D Spice Elements
 */
function StarAnise({ position, rotation, scale = 1 }) {
  const groupRef = useRef();

  // Create 8 carved carpel petals
  const petals = useMemo(() => {
    const list = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      list.push({
        angle,
        x: Math.cos(angle) * 0.09,
        z: Math.sin(angle) * 0.09
      });
    }
    return list;
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.x += delta * 0.3;
      groupRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Central pod core */}
      <mesh>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#451A03" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* 8 Star carpel petals */}
      {petals.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]} rotation={[0, -p.angle, 0.4]}>
          <mesh>
            <coneGeometry args={[0.03, 0.12, 6]} />
            <meshStandardMaterial color="#78350F" roughness={0.65} metalness={0.08} />
          </mesh>
          {/* Inner glossy seed */}
          <mesh position={[0, -0.015, 0.01]}>
            <sphereGeometry args={[0.016, 8, 8]} />
            <meshStandardMaterial color="#B45309" roughness={0.25} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CinnamonStick({ position, rotation, scale = 1 }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * 0.25;
      ref.current.rotation.x += delta * 0.35;
    }
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <cylinderGeometry args={[0.032, 0.035, 0.38, 16, 1, true]} />
        <meshStandardMaterial color="#78350F" roughness={0.75} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.008, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.027, 0.37, 12, 1, true]} />
        <meshStandardMaterial color="#451A03" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function CardamomPod({ position, rotation, scale = 1 }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.4;
      ref.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[0.04, 16, 12]} />
        <meshStandardMaterial color="#4D7C0F" roughness={0.6} metalness={0.08} />
      </mesh>
      {/* Ribbed ridges */}
      <mesh scale={[1.04, 1.4, 0.95]}>
        <sphereGeometry args={[0.038, 8, 8]} />
        <meshStandardMaterial color="#65A30D" roughness={0.5} wireframe={false} />
      </mesh>
    </group>
  );
}

function OrganicLeaf({ position, rotation, scale = 1, isMint = false }) {
  const ref = useRef();
  const seed = useMemo(() => Math.random() * 10, []);

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.getElapsedTime() + seed;
      ref.current.position.y += Math.sin(t * 1.5) * 0.0008;
      ref.current.rotation.z = rotation[2] + Math.sin(t * 1.2) * 0.15;
      ref.current.rotation.x = rotation[0] + Math.cos(t * 1.0) * 0.12;
    }
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <cylinderGeometry args={[0.05, 0.02, 0.16, 10, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color={isMint ? '#15803D' : '#166534'}
          roughness={0.45}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Central leaf rib */}
      <mesh position={[0, 0, 0.005]}>
        <cylinderGeometry args={[0.003, 0.002, 0.17, 6]} />
        <meshStandardMaterial color="#4ADE80" roughness={0.4} />
      </mesh>
    </group>
  );
}

function SaffronRiceGrains({ count = 25 }) {
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const meshRef = useRef();

  const particles = useMemo(() => {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        pos: [
          (Math.random() - 0.5) * 3.8,
          (Math.random() - 0.5) * 2.4,
          (Math.random() - 0.5) * 1.5
        ],
        rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        speed: 0.2 + Math.random() * 0.4,
        scale: 0.02 + Math.random() * 0.02
      });
    }
    return list;
  }, [count]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    particles.forEach((p, i) => {
      p.pos[1] += Math.sin(state.clock.getElapsedTime() * p.speed + i) * 0.001;
      dummy.position.set(p.pos[0], p.pos[1], p.pos[2]);
      dummy.rotation.set(p.rot[0] + delta * 0.3, p.rot[1] + delta * 0.2, p.rot[2]);
      dummy.scale.set(p.scale * 0.5, p.scale * 2.2, p.scale * 0.5);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial color="#FBBF24" roughness={0.3} metalness={0.1} />
    </instancedMesh>
  );
}

/**
 * Volumetric Steam Ribbons
 */
function VolumetricSteam({ count = 35 }) {
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const meshRef = useRef();

  const steam = useMemo(() => {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: (Math.random() - 0.5) * 0.9,
        y: -0.6 + Math.random() * 1.8,
        z: (Math.random() - 0.5) * 0.5,
        speed: 0.25 + Math.random() * 0.3,
        size: 0.12 + Math.random() * 0.25,
        life: Math.random()
      });
    }
    return list;
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    steam.forEach((p, i) => {
      p.life += delta * 0.35 * p.speed;
      if (p.life > 1.0) {
        p.life = 0;
        p.y = -0.6;
        p.x = (Math.random() - 0.5) * 0.8;
      }
      const curY = p.y + p.life * 1.6;
      const curX = p.x + Math.sin(p.life * Math.PI * 2) * 0.1;
      const curScale = p.size * (0.6 + p.life * 1.2);

      dummy.position.set(curX, curY, p.z);
      dummy.scale.set(curScale, curScale, curScale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <circleGeometry args={[1, 12]} />
      <meshBasicMaterial
        color="#F8FAFC"
        transparent
        opacity={0.12}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

/**
 * Dynamic 3D Scene Controller reacting to Scroll and Mouse Parallax
 */
function SceneElements({ scrollProgress = 0, mouseX = 0, mouseY = 0 }) {
  const cameraGroupRef = useRef();

  // Color temperature shifts across the 5 scenes
  const lightColors = [
    '#F36B38', // Dosa (copper/tangerine)
    '#E7B96B', // Idli (golden warm morning)
    '#F59E0B', // Poori (deep amber)
    '#EA580C', // Vada (fiery crimson)
    '#E7B96B'  // Biryani (royal gold)
  ];
  const colorIndex = Math.min(Math.floor(scrollProgress * 5), 4);
  const activeColor = lightColors[colorIndex] || '#F36B38';

  useFrame(() => {
    if (cameraGroupRef.current) {
      // Smooth mouse parallax interpolation
      cameraGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        cameraGroupRef.current.rotation.y,
        mouseX * 0.25,
        0.05
      );
      cameraGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        cameraGroupRef.current.rotation.x,
        -mouseY * 0.15,
        0.05
      );
    }
  });

  return (
    <group ref={cameraGroupRef}>
      {/* Dynamic 3-Point Lighting */}
      <ambientLight intensity={0.45} color="#FFF7ED" />
      <directionalLight
        position={[3, 4, 3]}
        intensity={1.6}
        color={activeColor}
        castShadow
      />
      <directionalLight position={[-3, 2, -2]} intensity={0.65} color="#93C5FD" />
      <spotLight
        position={[0, 4, 1]}
        intensity={1.2}
        angle={0.7}
        penumbra={0.6}
        color="#FFFDF7"
      />

      {/* Floating 3D Spice Ingredients with Parallax Depths */}
      <StarAnise position={[-1.6, 0.45, 0.2]} rotation={[0.4, 0.2, 0.3]} scale={1.2} />
      <StarAnise position={[1.7, -0.6, -0.3]} rotation={[-0.2, 0.5, 0.1]} scale={0.9} />
      <CinnamonStick position={[-1.4, -0.7, 0.4]} rotation={[0.6, -0.4, 0.8]} scale={1.1} />
      <CardamomPod position={[1.5, 0.75, 0.1]} rotation={[0.2, 0.8, -0.3]} scale={1.3} />
      <CardamomPod position={[-1.1, 0.9, -0.4]} rotation={[-0.5, 0.2, 0.4]} scale={0.95} />

      {/* Floating Organic Leaves (Curry & Mint) */}
      <OrganicLeaf position={[-1.5, -0.15, 0.5]} rotation={[0.4, 0.2, -0.5]} scale={1.2} />
      <OrganicLeaf position={[1.4, 0.1, 0.6]} rotation={[-0.3, 0.5, 0.4]} scale={1.1} isMint={true} />
      <OrganicLeaf position={[0.9, -0.85, 0.3]} rotation={[0.6, -0.3, 0.2]} scale={0.9} />

      {/* Saffron Basmati Rice Sprinkles */}
      <SaffronRiceGrains count={30} />

      {/* Volumetric Steam */}
      <VolumetricSteam count={35} />
    </group>
  );
}

export default function ThreeIngredientCanvas({ scrollProgress = 0, mouseX = 0, mouseY = 0 }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <SceneElements scrollProgress={scrollProgress} mouseX={mouseX} mouseY={mouseY} />
      </Canvas>
    </div>
  );
}
