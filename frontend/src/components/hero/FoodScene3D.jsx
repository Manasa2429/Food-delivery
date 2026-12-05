import React, { Suspense, Component, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import DiningTable3D from './DiningTable3D';
import FloatingIngredients3D from './scenes/FloatingIngredients3D';

/**
 * Camera Rig for the Dining Table:
 * Elevated perspective view angled down at the dining table with subtle mouse parallax.
 */
function DiningCameraRig({ mouseCoords }) {
  const { camera } = useThree();

  useFrame(() => {
    const targetX = mouseCoords.current.x * 0.35;
    const targetY = 1.42 + mouseCoords.current.y * 0.22;
    const targetZ = 2.15;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 4, 0.016);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 4, 0.016);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4, 0.016);

    camera.lookAt(0, -0.18, 0);
  });

  return null;
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.warn("WebGL Canvas fallback active:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Fallback static presentation if WebGL fails
 */
function TableFallback({ tableType, dishes = [], activeIndex = 0 }) {
  const activeDish = dishes[activeIndex] || dishes[0] || {};
  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#17191C] via-[#1E232A] to-[#17191C]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#E7B96B]/15 via-transparent to-transparent pointer-events-none" />
      <div className="relative z-10 text-center px-6">
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border-4 border-[#E7B96B]/40 shadow-2xl mx-auto mb-4 relative">
          <img
            src={activeDish.image || 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80'}
            alt={activeDish.name || 'Dining Table'}
            className="w-full h-full object-cover"
          />
        </div>
        <span className="inline-block px-3 py-1 rounded-full bg-[#F36B38] text-white text-[11px] font-black uppercase tracking-widest shadow-md">
          {tableType === 'veg' ? 'Pure Veg Dining Table' : 'Gourmet Non-Veg Table'}
        </span>
      </div>
    </div>
  );
}

/**
 * FoodScene3D:
 * Renders the 3D Rotating Dining Table with Floating Dishes,
 * warm chandelier spotlights, candlelight, rim lights, and floating spices.
 */
export default function FoodScene3D({
  tableType = 'veg',
  dishes = [],
  activeIndex = 0,
  manualRotation = 0,
  onPointerDown = null,
  onPointerMove = null,
  onPointerUp = null
}) {
  const mouseCoords = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    mouseCoords.current.x = x;
    mouseCoords.current.y = y;

    if (onPointerMove) onPointerMove(e);
  };

  const isVeg = tableType === 'veg';
  const spotlightColor = isVeg ? '#FFFBEB' : '#FFE8D6';
  const rimColor = isVeg ? '#10B981' : '#F36B38';

  return (
    <div
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none"
      onPointerDown={onPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <SceneErrorBoundary fallback={<TableFallback tableType={tableType} dishes={dishes} activeIndex={activeIndex} />}>
        <Canvas
          shadows
          camera={{ position: [0, 1.42, 2.15], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          dpr={[1, 1.5]}
        >
          <Suspense fallback={null}>
            <DiningCameraRig mouseCoords={mouseCoords} />

            {/* CINEMATIC RESTAURANT LIGHTING RIG */}
            {/* 1. Overhead Chandelier Warm Key Spotlight (Focuses on front active dish) */}
            <directionalLight
              position={[0, 4.2, 2.2]}
              intensity={2.8}
              color={spotlightColor}
              castShadow
              shadow-mapSize={[1024, 1024]}
              shadow-bias={-0.0001}
            />

            {/* 2. Soft Ambient Restaurant Dining Hall Fill */}
            <ambientLight intensity={0.9} color="#1E293B" />

            {/* 3. Dramatic Rim Backlight for Table & Dishes Separation */}
            <pointLight
              position={[0, 2.4, -1.8]}
              intensity={2.6}
              color={rimColor}
              distance={6}
            />

            {/* 4. Warm Front Fill Light */}
            <pointLight position={[1.4, 1.2, 1.6]} intensity={1.4} color="#FFFBEB" distance={4} />

            {/* FLOATING CULINARY HERBS & SPICES */}
            <FloatingIngredients3D />

            {/* ROTATING 3D DINING TABLE WITH FLOATING DISHES */}
            <DiningTable3D
              tableType={tableType}
              dishes={dishes}
              activeIndex={activeIndex}
              manualRotation={manualRotation}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
