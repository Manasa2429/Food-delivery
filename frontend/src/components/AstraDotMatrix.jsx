import React, { useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const AstraDotMatrix = ({ className = '' }) => {
  const canvasRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const mouse = {
      x: -1000,
      y: -1000,
      radius: 140,
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      initDots();
    };

    window.addEventListener('resize', handleResize);

    // Spacing between dots in grid
    const spacing = 36;
    let dots = [];

    const initDots = () => {
      dots = [];
      const cols = Math.floor(width / spacing) + 2;
      const rows = Math.floor(height / spacing) + 2;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          dots.push({
            baseX: i * spacing,
            baseY: j * spacing,
            x: i * spacing,
            y: j * spacing,
            radius: 1.5,
            glow: 0,
          });
        }
      }
    };

    initDots();

    const isDark = theme === 'dark';

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);

      // Render dots
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const dx = mouse.x - dot.x;
        const dy = mouse.y - dot.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Calculate proximity effect
        let scale = 1;
        let alpha = isDark ? 0.22 : 0.18;

        if (dist < mouse.radius) {
          const factor = 1 - dist / mouse.radius;
          scale = 1 + factor * 2.2;
          alpha = Math.min(1, alpha + factor * 0.7);

          // Subtle magnetic displacement toward cursor
          dot.x = dot.baseX + (dx / dist) * factor * 6;
          dot.y = dot.baseY + (dy / dist) * factor * 6;

          // Connective lines to mouse
          if (dist < 90) {
            ctx.beginPath();
            ctx.moveTo(dot.x, dot.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = isDark
              ? `rgba(249, 115, 22, ${factor * 0.25})`
              : `rgba(234, 88, 12, ${factor * 0.2})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        } else {
          // Return smoothly to base position with gentle floating
          dot.x += (dot.baseX - dot.x) * 0.1;
          dot.y += (dot.baseY - dot.y) * 0.1;
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius * scale, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${alpha})`
          : `rgba(15, 23, 42, ${alpha})`;
        ctx.fill();
      }

      // Cursor halo glow
      if (mouse.x > 0 && mouse.y > 0 && mouse.x < width && mouse.y < height) {
        const gradient = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          mouse.radius * 0.8
        );
        gradient.addColorStop(
          0,
          isDark ? 'rgba(249, 115, 22, 0.18)' : 'rgba(249, 115, 22, 0.12)'
        );
        gradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, mouse.radius * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
};

export default AstraDotMatrix;
