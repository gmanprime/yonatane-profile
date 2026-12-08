'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Two-channel "live capture" trace that streams right to left.
 * CH1 (yellow): random analog signal: a mean-reverting random walk with
 *               jitter and the occasional transient spike, like a live sensor feed.
 * CH2 (cyan):   random serial bitstream: irregular high/low bits with finite rise time.
 * Nothing is periodic, so the trace never repeats.
 * Renders a static capture when the user prefers reduced motion.
 */
const W = 400;
const H = 160;
const N = 120; // samples on screen
const SAMPLES_PER_SEC = 24;

function makeAnalog() {
  let v = 0;
  let drift = 0;
  return () => {
    // slow wandering drift + firm mean reversion + fast jitter
    drift += (Math.random() - 0.5) * 0.1;
    drift *= 0.9;
    v += drift + (Math.random() - 0.5) * 0.28 - v * 0.14;
    let out = v;
    if (Math.random() < 0.025) out += (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.4);
    // soft clip: never pins flat against the edge
    return Math.tanh(out);
  };
}

function makeDigital() {
  let level = Math.random() < 0.5 ? 1 : -1;
  let hold = 0;
  return () => {
    if (hold <= 0) {
      level = Math.random() < 0.55 ? -level : level;
      hold = 2 + Math.floor(Math.random() * 7); // irregular bit widths
    }
    hold--;
    return level;
  };
}

export function Waveform({ className }: { className?: string }) {
  const ch1 = useRef<SVGPathElement>(null);
  const ch2 = useRef<SVGPathElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextA = makeAnalog();
    const nextD = makeDigital();
    const a: number[] = Array.from({ length: N + 2 }, nextA);
    const d: number[] = Array.from({ length: N + 2 }, nextD);
    // smoothed digital level gives the bitstream a visible rise time
    const dSmooth: number[] = [];
    const rebuildDigital = () => {
      let cur = d[0];
      for (let i = 0; i < d.length; i++) {
        cur += (d[i] - cur) * 0.55;
        dSmooth[i] = cur;
      }
    };
    rebuildDigital();

    const draw = (frac: number) => {
      let p1 = '';
      let p2 = '';
      const step = W / N;
      for (let i = 0; i <= N; i++) {
        const x = (i - frac) * step;
        const y1 = H * 0.38 - a[i] * (H * 0.28);
        const y2 = H * 0.8 - dSmooth[i] * (H * 0.09);
        p1 += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y1.toFixed(1)}`;
        p2 += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y2.toFixed(1)}`;
      }
      ch1.current?.setAttribute('d', p1);
      ch2.current?.setAttribute('d', p2);
    };

    if (reduce) {
      draw(0);
      return;
    }

    let raf = 0;
    let visible = document.visibilityState === 'visible';
    let acc = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visible) {
        acc += dt * SAMPLES_PER_SEC;
        while (acc >= 1) {
          a.shift();
          a.push(nextA());
          d.shift();
          d.push(nextD());
          acc -= 1;
        }
        rebuildDigital();
        draw(acc);
      }
      raf = requestAnimationFrame(loop);
    };
    const onVis = () => {
      visible = document.visibilityState === 'visible';
      last = performance.now();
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
      <path ref={ch2} fill="none" stroke="#34e0d0" strokeWidth="1.3" filter="url(#osc-glow)" vectorEffect="non-scaling-stroke" opacity="0.7" />
      <path ref={ch1} fill="none" stroke="#f2d230" strokeWidth="1.6" filter="url(#osc-glow)" vectorEffect="non-scaling-stroke" opacity="0.85" />
    </svg>
  );
}
