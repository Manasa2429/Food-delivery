import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * CameraController
 * Smoothly interpolates the R3F perspective camera position and lookAt focus point
 * along a continuous cinematic tracking rail based on the scroll progress.
 *
 * Station positions:
 * - Dosa: x = -1.8
 * - Idli: x = -0.9
 * - Poori: x = 0.0
 * - Vada: x = 0.9
 * - Biryani: x = 1.8
 * - Finale Zoom: x = 0.0, z = 4.8, y = 2.4 (Crane pull-back)
 */
export default function CameraController({ scrollProgress = 0 }) {
  const { camera } = useThree();
  const currentTarget = useRef(new THREE.Vector3(-1.8, 1.05, 0));

  useFrame(() => {
    let desiredPos = new THREE.Vector3();
    let desiredTarget = new THREE.Vector3();

    if (scrollProgress < 0.2) {
      // Scene 1: Dosa Station (Macro cooking angle)
      const p = scrollProgress / 0.2;
      desiredPos.set(-1.8 + p * 0.1, 1.45, 1.25);
      desiredTarget.set(-1.8, 1.02, 0);
    } else if (scrollProgress < 0.4) {
      // Scene 2: Idli Steamer Station (Vertical steam catching angle)
      const p = (scrollProgress - 0.2) / 0.2;
      desiredPos.set(THREE.MathUtils.lerp(-1.7, -0.9, p), 1.55, 1.35);
      desiredTarget.set(THREE.MathUtils.lerp(-1.8, -0.9, p), 1.08, 0);
    } else if (scrollProgress < 0.6) {
      // Scene 3: Poori Fryer Kadai Station (Low angle dynamic view)
      const p = (scrollProgress - 0.4) / 0.2;
      desiredPos.set(THREE.MathUtils.lerp(-0.9, 0.0, p), 1.45, 1.3);
      desiredTarget.set(THREE.MathUtils.lerp(-0.9, 0.0, p), 1.05, 0);
    } else if (scrollProgress < 0.8) {
      // Scene 4: Medu Vada Station (Tight hand & fryer action angle)
      const p = (scrollProgress - 0.6) / 0.2;
      desiredPos.set(THREE.MathUtils.lerp(0.0, 0.9, p), 1.48, 1.32);
      desiredTarget.set(THREE.MathUtils.lerp(0.0, 0.9, p), 1.05, 0);
    } else if (scrollProgress < 0.94) {
      // Scene 5: Royal Dum Biryani Handi Station (Layering & aroma focus)
      const p = (scrollProgress - 0.8) / 0.14;
      desiredPos.set(THREE.MathUtils.lerp(0.9, 1.8, p), 1.58, 1.38);
      desiredTarget.set(THREE.MathUtils.lerp(0.9, 1.8, p), 1.12, 0);
    } else {
      // Grand Finale Zoom Out (0.94 -> 1.00): Cinematic crane pull-back revealing all 5 dishes & chef
      const p = (scrollProgress - 0.94) / 0.06;
      desiredPos.set(
        THREE.MathUtils.lerp(1.8, 0.0, p),
        THREE.MathUtils.lerp(1.58, 2.35, p),
        THREE.MathUtils.lerp(1.38, 4.5, p)
      );
      desiredTarget.set(
        THREE.MathUtils.lerp(1.8, 0.0, p),
        THREE.MathUtils.lerp(1.12, 1.08, p),
        0
      );
    }

    // Smooth camera position dampening
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 5, 0.016);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 5, 0.016);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 5, 0.016);

    // Smooth lookAt focus target dampening
    currentTarget.current.x = THREE.MathUtils.damp(currentTarget.current.x, desiredTarget.x, 5, 0.016);
    currentTarget.current.y = THREE.MathUtils.damp(currentTarget.current.y, desiredTarget.y, 5, 0.016);
    currentTarget.current.z = THREE.MathUtils.damp(currentTarget.current.z, desiredTarget.z, 5, 0.016);

    camera.lookAt(currentTarget.current);
  });

  return null;
}
