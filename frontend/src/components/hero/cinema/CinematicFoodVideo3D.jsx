import React, { useState, useRef, useEffect, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { Play, Pause, RotateCw, Sparkles, Compass } from 'lucide-react';

import IdliDropScene from './IdliDropScene';
import DosaRollScene from './DosaRollScene';
import BiryaniJumpScene from './BiryaniJumpScene';
import PooriBalloonScene from './PooriBalloonScene';
import BurgerStackScene from './BurgerStackScene';
import VadaSplashScene from './VadaSplashScene';
import CoffeePourScene from './CoffeePourScene';
import { createMarbleTableTexture } from '../../../utils/foodTextures';

const DISHES = [
  { id: 'idli', name: 'Steaming Idlis & Podi', Component: IdliDropScene, tag: 'Signature Drop' },
  { id: 'dosa', name: 'Mysore Masala Dosa', Component: DosaRollScene, tag: 'Crisp Roll' },
  { id: 'biryani', name: 'Royal Dum Biryani', Component: BiryaniJumpScene, tag: 'Flavor Jump' },
  { id: 'poori', name: 'Golden Balloon Poori', Component: PooriBalloonScene, tag: 'Crisp Inflation' },
  { id: 'burger', name: 'Artisan Brioche Burger', Component: BurgerStackScene, tag: 'Stack Impact' },
  { id: 'vada', name: 'Crispy Medu Vada', Component: VadaSplashScene, tag: 'Sambar Splash' },
  { id: 'coffee', name: 'Meter Filter Kaapi', Component: CoffeePourScene, tag: 'High Cascade' }
];

const SCENE_DURATION = 4.5; // seconds per dish
const TOTAL_DURATION = SCENE_DURATION * DISHES.length; // 31.5 seconds

/**
 * Marble Dining Table Base
 */
function DiningTableSurface() {
  const marbleTexture = useMemo(() => createMarbleTableTexture(), []);

  return (
    <group position={[0, -0.11, 0]}>
      {/* Luxury Dark Marble Tabletop */}
      <mesh receiveShadow position={[0, -0.015, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.03, 64]} />
        <meshStandardMaterial
          map={marbleTexture}
          roughness={0.18}
          metalness={0.25}
        />
      </mesh>
      {/* Muted Gold Beveled Edge */}
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[0.92, 0.012, 16, 64]} />
        <meshStandardMaterial color="#E7B96B" metalness={0.92} roughness={0.16} />
      </mesh>
      {/* Soft shadow catcher ring below */}
      <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 1.2, 48]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Scene Animator inside Three.js context
 */
function SceneMaster({ activeIndex, sceneProgress, isPlaying, onTick }) {
  const currentScene = DISHES[activeIndex] || DISHES[0];
  const Component = currentScene.Component;

  useFrame((state, delta) => {
    if (isPlaying) {
      onTick(delta);
    }
  });

  return (
    <group>
      <DiningTableSurface />
      <Component progress={sceneProgress} />
    </group>
  );
}

/**
 * Master 3D Cinematic Food Experience
 * Allows 360-degree interactive camera turn / orbit while the video loops automatically.
 */
export default function CinematicFoodVideo3D() {
  const [globalTime, setGlobalTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isOrbiting, setIsOrbiting] = useState(false);
  const controlsRef = useRef();

  // Calculate current dish index and normalized progress within scene
  const activeIndex = Math.floor(globalTime / SCENE_DURATION) % DISHES.length;
  const sceneProgress = (globalTime % SCENE_DURATION) / SCENE_DURATION;

  // Frame tick handler
  const handleTick = (delta) => {
    setGlobalTime((prev) => (prev + delta) % TOTAL_DURATION);
  };

  const jumpToDish = (index) => {
    setGlobalTime(index * SCENE_DURATION + 0.01);
  };

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-gradient-to-b from-[#0F1113] via-[#17191C] to-[#121417]">
      {/* 3D WebGL Canvas */}
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 1.3, 1.8], fov: 38 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <PerspectiveCamera makeDefault position={[0, 1.25, 1.75]} fov={38} />

        {/* Cinematic Studio 3-Point Lighting */}
        <ambientLight intensity={0.55} color="#FFF7ED" />
        {/* Main warm key light */}
        <directionalLight
          position={[2.5, 4.0, 2.5]}
          intensity={1.8}
          color="#FFE8D6"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
        />
        {/* Cool crisp rim light for culinary edge separation */}
        <directionalLight
          position={[-3.0, 2.5, -2.0]}
          intensity={0.8}
          color="#93C5FD"
        />
        {/* Warm appetizing orange fill bounce */}
        <directionalLight
          position={[0, -1.0, 2.0]}
          intensity={0.35}
          color="#F36B38"
        />
        {/* Centered overhead spotlight */}
        <spotLight
          position={[0, 3.5, 0]}
          angle={0.6}
          penumbra={0.7}
          intensity={1.4}
          color="#FFFDF9"
          castShadow
        />

        <Suspense fallback={null}>
          <SceneMaster
            activeIndex={activeIndex}
            sceneProgress={sceneProgress}
            isPlaying={isPlaying}
            onTick={handleTick}
          />
        </Suspense>

        {/* 3D Turn & Orbit Controls */}
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableZoom={true}
          minDistance={1.1}
          maxDistance={2.8}
          minPolarAngle={Math.PI / 6} // ~30 deg from top
          maxPolarAngle={Math.PI / 2.15} // just above table horizon
          dampingFactor={0.06}
          rotateSpeed={0.8}
          onStart={() => setIsOrbiting(true)}
          onEnd={() => setIsOrbiting(false)}
        />
      </Canvas>

      {/* Floating 3D Turn & Rotation Indicator (Minimal, translucent pill badge) */}
      <div className="absolute top-6 right-6 pointer-events-auto flex items-center gap-3">
        <button
          onClick={resetCamera}
          title="Reset 3D camera"
          className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white/80 hover:text-white text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-black/30"
        >
          <RotateCw className="w-3.5 h-3.5 text-amber-400" />
          <span>Reset 3D View</span>
        </button>

        <div className="px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-white/90 text-xs flex items-center gap-2 shadow-lg shadow-black/40">
          <Compass className={`w-3.5 h-3.5 text-orange-400 ${isOrbiting ? 'animate-spin' : ''}`} />
          <span className="font-medium tracking-wide">3D Interactive</span>
          <span className="text-[10px] text-white/50 border-l border-white/20 pl-2">Drag to Rotate</span>
        </div>
      </div>

      {/* Floating Minimal Dish Badge (Top Left) */}
      <div className="absolute top-6 left-6 pointer-events-none flex items-center gap-3">
        <div className="px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 shadow-xl flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          <span className="text-sm font-semibold tracking-wide text-white">
            {DISHES[activeIndex]?.name}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 font-semibold">
            {DISHES[activeIndex]?.tag}
          </span>
        </div>
      </div>

      {/* Bottom Floating Cinema Controls & Timeline Scrubber */}
      <div className="absolute bottom-6 inset-x-0 mx-auto max-w-4xl px-4 pointer-events-auto">
        <div className="p-3 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/60 flex flex-col gap-2.5">
          {/* Segmented Timeline Progress Bars */}
          <div className="grid grid-cols-7 gap-1.5 w-full items-center">
            {DISHES.map((dish, i) => {
              const isPast = i < activeIndex;
              const isCurrent = i === activeIndex;
              const segProgress = isPast ? 1 : isCurrent ? sceneProgress : 0;

              return (
                <button
                  key={dish.id}
                  onClick={() => jumpToDish(i)}
                  className="group relative h-2.5 rounded-full overflow-hidden bg-white/15 hover:bg-white/25 transition-all"
                  title={`Switch to ${dish.name}`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-75 ${
                      isCurrent
                        ? 'bg-gradient-to-r from-orange-500 to-amber-400 shadow-sm shadow-orange-500/50'
                        : isPast
                        ? 'bg-orange-500/80'
                        : 'bg-transparent'
                    }`}
                    style={{ width: `${segProgress * 100}%` }}
                  />
                </button>
              );
            })}
          </div>

          {/* Dish Switcher Buttons & Playback Toggle */}
          <div className="flex items-center justify-between gap-2 pt-1">
            {/* Play / Pause Toggle */}
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="p-2 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white transition-all shadow-md shadow-orange-500/30 flex items-center justify-center"
              title={isPlaying ? 'Pause 3D Loop' : 'Play 3D Loop'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            {/* Dish Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {DISHES.map((dish, i) => {
                const isActive = i === activeIndex;
                return (
                  <button
                    key={dish.id}
                    onClick={() => jumpToDish(i)}
                    className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-zinc-900 font-semibold shadow-md shadow-white/20 scale-105'
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {dish.name.split(' ')[0]} {dish.name.split(' ')[1] || ''}
                  </button>
                );
              })}
            </div>

            {/* Quick 3D Loop Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-white/50 pl-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>360° Real-time 3D</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
