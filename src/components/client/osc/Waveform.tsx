'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Two-channel animated oscilloscope trace.
 * CH1 (yellow): a noisy signal resolving into a clean sine (data → model).
 * CH2 (cyan):  a PWM-ish square wave (power electronics).
 * Renders a static frame when the user prefers reduced motion.
 */
export function Waveform({ className }: { className?: string }) {
  const ch1 = useRef<SVGPathElement>(null);
  const ch2 = useRef<SVGPathElement>(null);

  useEffect(() => {
    const W = 400;
    const H = 160;
    const N = 160;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Deterministic pseudo-noise so frames don't jitter wildly
    const noise = (x: number) => {
      const s = Math.sin(x * 12.9898) * 43758.5453;
      return s - Math.floor(s) - 0.5;
    };

    const draw = (t: number) => {
      let d1 = '';
      let d2 = '';
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        const u = i / N;
        // CH1: sine + harmonics, noise fades out left→right (denoising)
        const phase = u * Math.PI * 6 - t * 1.6;
        const clean = Math.sin(phase) * 0.8 + Math.sin(phase * 3) * 0.12;
        const n = noise(i + Math.floor(t * 12)) * (1 - u) * 0.9;
        const y1 = H * 0.36 - (clean + n) * (H * 0.26);
        d1 += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y1.toFixed(1)}`;

        // CH2: square wave with slight rise time
        const sq = Math.tanh(Math.sin(u * Math.PI * 8 - t * 2.2) * 6);
        const y2 = H * 0.8 - sq * (H * 0.1);
        d2 += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y2.toFixed(1)}`;
      }
      ch1.current?.setAttribute('d', d1);
      ch2.current?.setAttribute('d', d2);
    };

    if (reduce) {
      draw(0.6);
      return;
    }

    let raf = 0;
    let visible = true;
    const start = performance.now();
    const loop = (now: number) => {
      if (visible) draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const onVis = () => {
      visible = document.visibilityState === 'visible';
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <svg className={className} viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="osc-glow" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path ref={ch2} fill="none" stroke="#34e0d0" strokeWidth="1.6" filter="url(#osc-glow)" vectorEffect="non-scaling-stroke" opacity="0.9" />
      <path ref={ch1} fill="none" stroke="#f2d230" strokeWidth="2" filter="url(#osc-glow)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
