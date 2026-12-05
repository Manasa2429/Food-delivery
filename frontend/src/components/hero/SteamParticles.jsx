import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * GPU Instanced Steam Particle System
 * Emits soft, rising, expanding volumetric steam ribbons with continuous ambient animation.
 */
export default function SteamParticles({ count = 60, position = [0, 0, 0], scale = 1, intensity = 1.0 }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.CircleGeometry(0.5, 8), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#F8FAFC',
        transparent: true,
        opacity: 0.18 * intensity,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }),
    [intensity]
  );

  // Generate particle life cycle metadata
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        x: (Math.random() - 0.5) * 0.35 * scale,
        y: Math.random() * 1.5 * scale,
        z: (Math.random() - 0.5) * 0.35 * scale,
        speed: 0.3 + Math.random() * 0.4,
        rotSpeed: (Math.random() - 0.5) * 0.8,
        rot: Math.random() * Math.PI * 2,
        size: 0.08 + Math.random() * 0.12 * scale,
        life: Math.random() // Normalized life 0 -> 1
      });
    }
    return temp;
  }, [count, scale]);

  useFrame((state, delta) => {
    if (!meshRef.current || !meshRef.current.instanceMatrix || intensity <= 0.01) return;

    particles.forEach((p, i) => {
      p.life += delta * 0.4 * p.speed;
      if (p.life > 1.0) {
        p.life = 0;
        p.x = (Math.random() - 0.5) * 0.3 * scale;
        p.y = 0;
        p.z = (Math.random() - 0.5) * 0.3 * scale;
      }

      // Rising motion with subtle lateral drift
      p.y += delta * p.speed * 0.6;
      p.rot += delta * p.rotSpeed;

      // Particle expands and fades as it rises
      const expansion = 1.0 + p.life * 1.8;
      const currentSize = p.size * expansion * Math.sin(p.life * Math.PI) * intensity;

      dummy.position.set(position[0] + p.x, position[1] + p.y, position[2] + p.z);
      dummy.rotation.z = p.rot;
      dummy.scale.set(currentSize, currentSize, currentSize);
      dummy.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
