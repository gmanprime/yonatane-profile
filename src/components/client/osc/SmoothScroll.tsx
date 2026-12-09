'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Inertial ("drag") page scrolling, same feel as dentrace.io.
 * Lenis drives the native scroll position, so window scroll listeners
 * (top bar, scroll trace) keep working. Skipped for reduced-motion users.
 * Add data-lenis-prevent to any inner scroll area that should scroll natively.
 */
let instance: Lenis | null = null;

/** Scroll to the top through Lenis when it is running, natively otherwise. */
export function scrollToTop() {
  if (instance) instance.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.2,
      anchors: { offset: -72 },
      autoRaf: true,
    });

    instance = lenis;
    return () => {
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, []);

  return null;
}
