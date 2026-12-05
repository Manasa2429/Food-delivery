import React, { Component } from 'react';
import CinematicScrollHero from './cinematic/CinematicScrollHero';

/**
 * WebGL / Error Boundary wrapper
 */
class WebGLBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Cinematic Scroll Hero render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-screen flex items-center justify-center bg-[#17191C] text-white">
          <div className="text-center p-8">
            <span className="text-4xl block mb-3">🍽️</span>
            <p className="text-zinc-400 text-sm">Cinematic Hero initializing...</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Full-Screen Cinematic Scroll-Driven Hero Section
 * Features 5 connected food presentations: Dosa, Idli, Poori, Medu Vada, Biryani.
 * Pinned GSAP ScrollTrigger sequence with real-time 3D floating ingredients,
 * depth-of-field lens blur, and seamless transition to food discovery.
 */
export default function HeroSection({ onExploreClick, onMenuClick }) {
  return (
    <section className="relative w-full bg-[#17191C]">
      <WebGLBoundary>
        <CinematicScrollHero
          onExploreClick={onExploreClick}
          onMenuClick={onMenuClick}
        />
      </WebGLBoundary>
    </section>
  );
}
