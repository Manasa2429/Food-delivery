import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SEVEN_SCENES = [
  {
    id: 'biryani',
    number: '01',
    title: 'BIRYANI',
    tagline: 'AN EXPERIENCE IN EVERY GRAIN.',
    category: 'Biryani',
    badge: 'ROYAL DUM COOKING',
    videoSrc: '/videos/01_biryani_grand_entrance.mp4',
    posterSrc: '/videos/posters/01_biryani_grand_entrance.jpg',
    accentColor: '#D6A34A',
    description: 'Aromatic long-grain Basmati rice slow-infused with saffron, whole spices, and succulent tender cuts.'
  },
  {
    id: 'burger',
    number: '02',
    title: 'BURGER',
    tagline: 'BUILT LAYER BY LAYER.',
    category: 'Burgers',
    badge: 'FLAME-GRILLED ARTISTRY',
    videoSrc: '/videos/02_burger_assembly.mp4',
    posterSrc: '/videos/posters/02_burger_assembly.jpg',
    accentColor: '#F47B20',
    description: 'Juicy handcrafted patty, melted Wisconsin cheddar, and garden-fresh greens stacked inside warm brioche.'
  },
  {
    id: 'pizza',
    number: '03',
    title: 'PIZZA',
    tagline: 'MADE FOR THE LOVE OF CHEESE.',
    category: 'Pizza',
    badge: 'WOOD-FIRED NAPOLI',
    videoSrc: '/videos/03_pizza_rotation.mp4',
    posterSrc: '/videos/posters/03_pizza_rotation.jpg',
    accentColor: '#EAB308',
    description: 'Charred artisan sourdough crust, crushed San Marzano tomatoes, and decadent molten buffalo mozzarella.'
  },
  {
    id: 'fries',
    number: '04',
    title: 'FRENCH FRIES',
    tagline: 'CRISP. GOLDEN. PERFECT.',
    category: 'Kebabs', // or Snacks/Tandoori
    badge: 'GOLDEN CRUNCH',
    videoSrc: '/videos/04_french_fries_rain.mp4',
    posterSrc: '/videos/posters/04_french_fries_rain.jpg',
    accentColor: '#F59E0B',
    description: 'Hand-cut russet potatoes fried to crisp perfection and dusted with sea salt and aromatic herbs.'
  },
  {
    id: 'dosa',
    number: '05',
    title: 'DOSA',
    tagline: 'THE ART OF SOUTH INDIAN FLAVOUR.',
    category: 'South Indian',
    badge: 'HERITAGE TAWA CRAFT',
    videoSrc: '/videos/05_dosa_preparation.mp4',
    posterSrc: '/videos/posters/05_dosa_preparation.jpg',
    accentColor: '#D6A34A',
    description: 'Golden fermented crepe swirled on traditional cast iron, lavished with pure desi ghee and spiced potato.'
  },
  {
    id: 'dessert',
    number: '06',
    title: 'CHOCOLATE DESSERT',
    tagline: 'A LITTLE MOMENT OF SWEETNESS.',
    category: 'Desserts',
    badge: 'INDULGENT CONFECTION',
    videoSrc: '/videos/06_chocolate_dessert.mp4',
    posterSrc: '/videos/posters/06_chocolate_dessert.jpg',
    accentColor: '#D6A34A',
    description: 'Velvety dark chocolate ganache flowing through delicate crumb and finished with pure sea salt.'
  },
  {
    id: 'mango',
    number: '07',
    title: 'MANGO JUICE',
    tagline: 'FRESHNESS IN EVERY SIP.',
    category: 'Beverages',
    badge: 'SUN-RIPENED RATNAGIRI',
    videoSrc: '/videos/07_mango_juice_pour.mp4',
    posterSrc: '/videos/posters/07_mango_juice_pour.jpg',
    accentColor: '#F59E0B',
    description: 'Pure Alphonso nectar poured chilled and silky smooth, bringing vibrant summer to every drop.'
  }
];

export default function FoodWalaVideoHero({ onCategorySelect, onExploreClick }) {
  const navigate = useNavigate();
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const sectionRefs = useRef([]);
  const videoRefs = useRef([]);
  const contentRefs = useRef([]);

  // Smart Video Playback & Scene Activation via IntersectionObserver
  useEffect(() => {
    // 1. Immediately activate scene 0 on initial page load
    activateScene(0);

    // 2. Observe each section as it scrolls into view
    const observers = [];
    sectionRefs.current.forEach((section, index) => {
      if (!section) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateScene(index);
            } else {
              pauseScene(index);
            }
          });
        },
        { threshold: 0.45 }
      );

      observer.observe(section);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const activateScene = (index) => {
    setActiveSceneIndex(index);

    // Play active video
    const currentVideo = videoRefs.current[index];
    if (currentVideo) {
      currentVideo.play().catch(() => {
        // Handled silently for browser autoplay policy
      });
    }

    // Pause all other videos
    videoRefs.current.forEach((v, i) => {
      if (i !== index && v) {
        v.pause();
      }
    });
  };

  const pauseScene = (index) => {
    const video = videoRefs.current[index];
    if (video) {
      video.pause();
    }
  };

  const handleCtaClick = (category) => {
    if (category) {
      navigate(`/restaurants?cuisine=${encodeURIComponent(category)}`);
    } else {
      navigate('/restaurants');
    }
  };

  return (
    <div id="cinematic-scenes" className="relative w-full bg-[#0B0B0B] text-white">
      {/* 7 FULL-SCREEN CINEMATIC VIDEO SECTIONS (100vw × 100vh Edge-to-Edge) */}
      {SEVEN_SCENES.map((scene, index) => {
        return (
          <section
            key={scene.id}
            ref={(el) => (sectionRefs.current[index] = el)}
            className="relative w-full h-screen overflow-hidden flex items-center justify-center border-b border-white/5"
            style={{ minHeight: '100vh' }}
          >
            {/* FULL-SCREEN BACKGROUND VIDEO (100vw × 100vh, object-fit: cover) */}
            <video
              ref={(el) => (videoRefs.current[index] = el)}
              src={scene.videoSrc}
              poster={scene.posterSrc}
              autoPlay={index === 0}
              muted
              loop
              playsInline
              preload={index === 0 ? "auto" : "metadata"}
              className="absolute inset-0 w-full h-full object-cover transform scale-100 transition-transform duration-1000"
            />

            {/* CINEMATIC LUXURY GRADIENT OVERLAYS FOR TEXT LEGIBILITY */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-black/40 to-[#0B0B0B]/70 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_30%,_rgba(11,11,11,0.8)_95%)] pointer-events-none" />

            {/* LARGE WATERMARK BACKGROUND SCENE NUMBER */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none">
              <span className="font-bold text-[22vw] text-white/[0.03] tracking-tighter leading-none">
                {scene.number}
              </span>
            </div>

            {/* EDITORIAL CONTENT OVERLAY (Centered Cinematic Framing) */}
            <div
              ref={(el) => (contentRefs.current[index] = el)}
              className="relative z-20 max-w-5xl mx-auto px-6 sm:px-12 text-center flex flex-col items-center space-y-6 pt-20 sm:pt-24"
            >
              {/* Large Editorial Headline */}
              <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-bold text-white tracking-tight leading-[0.95] drop-shadow-2xl">
                {scene.title}
              </h1>

              {/* Explicit User-Requested Tagline */}
              <p className="text-xl sm:text-2xl md:text-3xl tracking-wide font-medium text-[#F7EFE2] drop-shadow-md max-w-3xl">
                "{scene.tagline}"
              </p>

              {/* Descriptive Subtext */}
              <p className="text-sm sm:text-base text-zinc-300 font-normal max-w-xl leading-relaxed hidden sm:block">
                {scene.description}
              </p>

              {/* Primary Call to Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => handleCtaClick(scene.category)}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-95 text-white font-bold text-sm tracking-wide shadow-2xl shadow-[#D6A34A]/30 transition-all flex items-center gap-2 group"
                >
                  <span>Explore {scene.category}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
