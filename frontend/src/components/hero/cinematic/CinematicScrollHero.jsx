import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CINEMATIC_SCENES } from './CinematicSceneData';
import ThreeIngredientCanvas from './ThreeIngredientCanvas';
import ForegroundParticles from './ForegroundParticles';
import DishComposition from './DishComposition';
import CinematicHud from './CinematicHud';

// Register GSAP ScrollTrigger plugin safely
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function CinematicScrollHero({ onExploreClick, onMenuClick }) {
  const containerRef = useRef(null);
  const stickyStageRef = useRef(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const currentDish = CINEMATIC_SCENES[activeIndex] || CINEMATIC_SCENES[0];

  // GSAP ScrollTrigger Integration
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Set up master pinned scroll trigger timeline
    const st = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      onUpdate: (self) => {
        const p = self.progress;
        setScrollProgress(p);

        // Map progress across the 5 scenes (0.0 to 1.0)
        const idx = Math.min(Math.floor(p * CINEMATIC_SCENES.length), CINEMATIC_SCENES.length - 1);
        setActiveIndex(idx);
      }
    });

    return () => {
      st.kill();
    };
  }, []);

  // Subtle Mouse Parallax Handler
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Smooth jump to any specific food scene
  const handleJumpToScene = (idx) => {
    if (!containerRef.current) return;
    const totalHeight = containerRef.current.offsetHeight - window.innerHeight;
    const targetScroll = containerRef.current.offsetTop + (idx / CINEMATIC_SCENES.length) * totalHeight;
    window.scrollTo({
      top: targetScroll + 10,
      behavior: 'smooth'
    });
  };

  const handleSkipToContent = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      const el = document.getElementById('discovery-transition');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Horizontal parallax calculation for oversized editorial watermark typography
  const watermarkX = (scrollProgress * -120) % 60;

  // Finale camera pull-back effect near end of scroll (0.85 -> 1.0)
  const finalePullback =
    scrollProgress > 0.85 ? 1.0 - (scrollProgress - 0.85) * 0.4 : 1.0;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[520vh] bg-[#17191C] select-none"
    >
      {/* PINNED STICKY STAGE (Locked in viewport while scrolling through the 5 scenes) */}
      <div
        ref={stickyStageRef}
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between"
        style={{
          transform: `scale(${finalePullback})`,
          transition: 'transform 0.1s ease-out'
        }}
      >
        {/* LAYER 0: DYNAMIC ATMOSPHERIC BACKGROUND GRADIENT */}
        <div
          className="absolute inset-0 pointer-events-none transition-colors duration-1000"
          style={{
            background: `radial-gradient(ellipse at 70% 50%, ${currentDish.glowColor} 0%, rgba(23,25,28,0.92) 55%, #17191C 100%)`
          }}
        />

        {/* Ambient Dark Italian Slate Texture */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* LAYER 1: OVERSIZED EDITORIAL WATERMARK TYPOGRAPHY */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
          <div
            className="whitespace-nowrap font-bold text-[18vw] leading-none text-white/[0.04] tracking-tighter uppercase select-none transition-transform duration-150 ease-out"
            style={{
              transform: `translateX(${watermarkX}vw)`
            }}
          >
            {currentDish.watermark} • BENGALURU • {currentDish.watermark} • FOODIEGO
          </div>
        </div>

        {/* Huge Station Roman Numeral in Background Corner */}
        <div className="absolute top-1/4 right-8 lg:right-24 font-bold text-[14vw] leading-none text-white/[0.03] pointer-events-none select-none">
          {currentDish.number}
        </div>

        {/* LAYER 2: REAL-TIME 3D THREE.JS INGREDIENT & ATMOSPHERE CANVAS */}
        <ThreeIngredientCanvas
          scrollProgress={scrollProgress}
          mouseX={mousePos.x}
          mouseY={mousePos.y}
        />

        {/* LAYER 4: FLOATING FOREGROUND SPICES WITH LENS DEPTH-OF-FIELD BLUR */}
        <ForegroundParticles
          spices={currentDish.floatingSpices}
          mouseX={mousePos.x}
          mouseY={mousePos.y}
        />

        {/* LAYER 3 & 5: MAIN SPLIT VIEWPORT (Left: Storytelling, Right: Hero Food) */}
        <div className="relative z-20 max-w-7xl mx-auto w-full px-6 sm:px-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 py-8 lg:py-0">
          {/* LEFT COLUMN: EDITORIAL TYPOGRAPHY & DISH STORY (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-4 pt-12 lg:pt-0">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: currentDish.accentColor }}
              />
              <span className="text-[11px] tracking-widest uppercase font-semibold text-[#E7B96B]">
                {currentDish.tagline}
              </span>
            </div>

            {/* Oversized Editorial Dish Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl text-white font-bold tracking-tight leading-[1.08] transition-all duration-500">
              {currentDish.name}
            </h1>

            {/* Headline Subtext */}
            <p className="text-lg sm:text-xl italic text-amber-200/80 font-normal">
              "{currentDish.headline}"
            </p>

            {/* Culinary Narrative Description */}
            <p className="text-sm sm:text-base text-zinc-300 font-normal leading-relaxed max-w-lg">
              {currentDish.description}
            </p>

            {/* Accompaniments List */}
            <div className="pt-2 flex flex-wrap gap-2">
              {currentDish.accompaniments.map((acc, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-white/80 backdrop-blur-sm"
                >
                  ✓ {acc}
                </span>
              ))}
            </div>

            {/* Restaurant Provenance Tag */}
            <div className="pt-2 flex items-center gap-3 text-xs text-zinc-400 font-medium">
              <span className="text-white font-semibold">{currentDish.restaurantName}</span>
              <span>•</span>
              <span>{currentDish.location}</span>
              <span>•</span>
              <span className="text-[#E7B96B] font-medium tabular-nums">{currentDish.prepTime}</span>
            </div>
          </div>

          {/* RIGHT COLUMN: PHOTOREALISTIC 3D HERO FOOD COMPOSITION (7 Columns) */}
          <div className="lg:col-span-7 flex items-center justify-center relative">
            <DishComposition
              dish={currentDish}
              mouseX={mousePos.x}
              mouseY={mousePos.y}
              isCurrent={true}
            />
          </div>
        </div>

        {/* LAYER 6: PERSISTENT EDITORIAL CINEMA HUD */}
        <CinematicHud
          scenes={CINEMATIC_SCENES}
          activeIndex={activeIndex}
          scrollProgress={scrollProgress}
          onJumpToScene={handleJumpToScene}
          onSkipToContent={handleSkipToContent}
        />
      </div>

      {/* TRANSITION INTO FOOD DISCOVERY (Anchor right after the pinned 520vh scroll) */}
      <div id="discovery-transition" className="relative -mt-2 w-full">
        {/* Soft gradient seam bridging the dark cinematic finale into warm cream */}
        <div className="w-full h-32 bg-gradient-to-b from-[#17191C] via-[#2A231C] to-[#FFF7ED]" />
      </div>
    </div>
  );
}
