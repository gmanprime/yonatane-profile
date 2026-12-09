'use client';

import React, { useEffect, useState } from 'react';
import s from '../osc.module.css';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Types `text` out character by character after `delay` ms, then leaves a
 * blinking cursor. Screen readers get the full text immediately.
 */
export function Typewriter({ text, delay = 500, speed = 42 }: { text: string; delay?: number; speed?: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let i = 0;
    let timer = 0;
    const tick = () => {
      i += 1;
      setShown(i);
      if (i < text.length) timer = window.setTimeout(tick, speed + Math.random() * speed * 0.8);
    };
    timer = window.setTimeout(() => {
      if (prefersReduced()) setShown(text.length);
      else tick();
    }, prefersReduced() ? 0 : delay);
    return () => window.clearTimeout(timer);
  }, [text, delay, speed]);

  const done = shown >= text.length;
  return (
    <>
      <span className={s.srOnly}>{text}</span>
      <span className={s.typeStack} aria-hidden="true">
        <span className={s.typeGhost}>
          {text}
          <span className={s.cursor} />
        </span>
        <span>
          {text.slice(0, shown)}
          <span className={`${s.cursor} ${done ? '' : s.cursorSolid}`} />
        </span>
      </span>
    </>
  );
}

/**
 * Counts a numeric readout up from zero, keeping zero padding ("04").
 * Non-numeric values are shown as-is.
 */
export function CountUp({ value, delay = 300, duration = 1100 }: { value: string; delay?: number; duration?: number }) {
  const target = /^\d+$/.test(value) ? parseInt(value, 10) : null;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (target === null) return;
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      setN(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    const timer = window.setTimeout(() => {
      if (prefersReduced()) setN(target);
      else raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, delay, duration]);

  if (target === null) return <>{value}</>;
  return <>{String(n).padStart(value.length, '0')}</>;
}

/**
 * Faint PCB traces fixed behind the whole site, with signal pulses travelling
 * along them. Pure SVG + CSS; static for reduced motion. Rendered once per page
 * from TopBar.
 */
const TRACES = [
  'M-10 90 H220 L260 130 H520 L560 90 H760',
  'M-10 420 H120 L170 370 H420 L460 410 H700 L740 370 H1210',
  'M600 -10 V60 L640 100 V200 L600 240 V330',
  'M1210 150 H1040 L1000 190 H880 L840 230 V300',
  'M1210 520 H960 L920 480 H780 L740 520 H560',
  'M300 530 V470 L340 430 H380',
];

export function SiteTraces() {
  return (
    <svg className={s.siteTraces} viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {TRACES.map((d, i) => (
        <g key={i}>
          <path d={d} className={s.traceBase} />
          <path d={d} className={s.tracePulse} pathLength={100} style={{ ['--i' as string]: i }} />
        </g>
      ))}
      {[
        [220, 90],
        [560, 90],
        [170, 370],
        [460, 410],
        [640, 100],
        [1000, 190],
        [920, 480],
        [340, 430],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.5} className={s.traceVia} />
      ))}
    </svg>
  );
}
