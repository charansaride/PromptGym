import React, { useEffect, useRef, useState } from 'react';

interface SilkBackgroundAnimationProps {
  children: React.ReactNode;
  className?: string;
}

export function SilkBackgroundAnimation({
  children,
  className = '',
}: SilkBackgroundAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = Math.max(1, Math.floor(window.innerWidth / 4));
    let height = Math.max(1, Math.floor(window.innerHeight / 4));

    const resize = () => {
      width = Math.max(1, Math.floor(window.innerWidth / 4));
      height = Math.max(1, Math.floor(window.innerHeight / 4));
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize);

    let isHidden = document.visibilityState === 'hidden';
    const handleVisibilityChange = () => {
      isHidden = document.visibilityState === 'hidden';
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let time = 0;
    let lastDrawTime = 0;
    const frameInterval = 1000 / 30; // Cap at ~30 FPS

    const ribbons = [
      {
        yFactor: 0.34,
        amplitude: 0.13,
        freq: 2.1,
        speed: 0.42,
        phase: 0.2,
        thickness: 0.28,
        stops: ['rgba(109, 40, 217, 0.55)', 'rgba(124, 58, 237, 0.38)', 'rgba(6, 182, 212, 0.42)'],
      },
      {
        yFactor: 0.48,
        amplitude: 0.16,
        freq: 1.7,
        speed: -0.32,
        phase: 1.7,
        thickness: 0.34,
        stops: ['rgba(124, 58, 237, 0.48)', 'rgba(6, 182, 212, 0.45)', 'rgba(34, 211, 238, 0.32)'],
      },
      {
        yFactor: 0.62,
        amplitude: 0.12,
        freq: 2.5,
        speed: 0.28,
        phase: 3.1,
        thickness: 0.26,
        stops: ['rgba(6, 182, 212, 0.38)', 'rgba(109, 40, 217, 0.52)', 'rgba(34, 211, 238, 0.28)'],
      },
      {
        yFactor: 0.42,
        amplitude: 0.09,
        freq: 3.1,
        speed: 0.5,
        phase: 4.4,
        thickness: 0.18,
        stops: ['rgba(34, 211, 238, 0.28)', 'rgba(124, 58, 237, 0.42)', 'rgba(109, 40, 217, 0.25)'],
      },
    ];

    const drawSilk = (now: number) => {
      animationFrameRef.current = requestAnimationFrame(drawSilk);

      if (isHidden) return;
      if (now - lastDrawTime < frameInterval) return;

      const delta = lastDrawTime === 0 ? 0.033 : Math.min(0.06, (now - lastDrawTime) / 1000);
      lastDrawTime = now;
      time += delta;

      // Deep #090714 base
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#090714';
      ctx.fillRect(0, 0, width, height);

      // Ambient silk glow
      const ambient = ctx.createRadialGradient(
        width * (0.5 + 0.12 * Math.sin(time * 0.25)),
        height * (0.45 + 0.08 * Math.cos(time * 0.2)),
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      ambient.addColorStop(0, 'rgba(109, 40, 217, 0.24)');
      ambient.addColorStop(0.45, 'rgba(6, 182, 212, 0.10)');
      ambient.addColorStop(1, 'rgba(9, 7, 20, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Flowing silk waves
      ctx.globalCompositeOperation = 'screen';
      const step = Math.max(3, Math.floor(width / 36));

      for (let r = 0; r < ribbons.length; r++) {
        const ribbon = ribbons[r];
        const baseY = height * ribbon.yFactor;
        const amp = height * ribbon.amplitude;
        const thick = height * ribbon.thickness;

        const grad = ctx.createLinearGradient(0, baseY - thick, width, baseY + thick);
        grad.addColorStop(0, ribbon.stops[0]);
        grad.addColorStop(0.5, ribbon.stops[1]);
        grad.addColorStop(1, ribbon.stops[2]);

        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const nx = x / width;
          const wave1 = Math.sin(nx * Math.PI * ribbon.freq + time * ribbon.speed + ribbon.phase);
          const wave2 = Math.cos(nx * Math.PI * (ribbon.freq * 0.65) - time * ribbon.speed * 0.8 + r);
          const y = baseY + (wave1 * 0.65 + wave2 * 0.35) * amp;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        for (let x = width + step; x >= 0; x -= step) {
          const nx = x / width;
          const wave1 = Math.sin(nx * Math.PI * ribbon.freq + time * ribbon.speed + ribbon.phase + 0.7);
          const wave2 = Math.cos(nx * Math.PI * (ribbon.freq * 0.65) - time * ribbon.speed * 0.8 + r + 0.5);
          const fold = thick * (0.6 + 0.4 * Math.sin(nx * Math.PI + time * 0.4 + r));
          const y = baseY + (wave1 * 0.65 + wave2 * 0.35) * amp + fold;
          ctx.lineTo(x, y);
        }

        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Subtle silk highlight edge
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const nx = x / width;
          const wave1 = Math.sin(nx * Math.PI * ribbon.freq + time * ribbon.speed + ribbon.phase);
          const wave2 = Math.cos(nx * Math.PI * (ribbon.freq * 0.65) - time * ribbon.speed * 0.8 + r);
          const y = baseY + (wave1 * 0.65 + wave2 * 0.35) * amp;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(167, 139, 250, 0.25)' : 'rgba(34, 211, 238, 0.24)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    };

    animationFrameRef.current = requestAnimationFrame(drawSilk);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [reducedMotion]);

  return (
    <div className={`relative min-h-screen w-full overflow-hidden bg-[#090714] ${className}`}>
      {reducedMotion ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 42%, rgba(124, 58, 237, 0.28) 0%, rgba(6, 182, 212, 0.16) 45%, rgba(9, 7, 20, 0.96) 100%)',
          }}
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ filter: 'blur(18px) saturate(1.15)', transform: 'scale(1.08)' }}
        />
      )}

      {/* Dark vignette overlay for readable contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(9, 7, 20, 0.24) 0%, rgba(9, 7, 20, 0.68) 62%, #090714 100%)',
        }}
      />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        {children}
      </div>
    </div>
  );
}

export default SilkBackgroundAnimation;
