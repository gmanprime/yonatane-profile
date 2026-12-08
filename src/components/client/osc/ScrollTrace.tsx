'use client';

import React, { useEffect, useRef } from 'react';
import s from '../osc.module.css';

/**
 * A vertical circuit trace in the left gutter of its parent. As the page
 * scrolls, a signal fills the trace down to the middle of the viewport and
 * every `[data-rail-node]` pad it passes lights up. Also drives the thin
 * `[data-scroll-progress]` bar in the top bar.
 *
 * Updates are written straight to the DOM inside requestAnimationFrame, so
 * scrolling never re-renders React.
 */
export function ScrollTrace() {
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const fill = fillRef.current;
    const head = headRef.current;
    const host = rail?.parentElement;
    if (!rail || !fill || !head || !host) return;

    const progress = document.querySelector<HTMLElement>('[data-scroll-progress]');
    let raf = 0;

    const update = () => {
      raf = 0;
      const box = host.getBoundingClientRect();
      const probe = window.innerHeight * 0.55;
      const len = Math.max(0, Math.min(box.height, probe - box.top));

      fill.style.height = `${len}px`;
      head.style.transform = `translate(-50%, ${len}px)`;
      head.style.opacity = len > 0 && len < box.height ? '1' : '0';

      host.querySelectorAll<HTMLElement>('[data-rail-node]').forEach((node) => {
        const r = node.getBoundingClientRect();
        const y = r.top - box.top + r.height / 2;
        node.classList.toggle(s.railNodeLit, y <= len);
      });

      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Content above can change height after load (images, fonts)
    const ro = new ResizeObserver(schedule);
    ro.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={railRef} className={s.rail} aria-hidden="true">
      <div ref={fillRef} className={s.railFill} />
      <div ref={headRef} className={s.railHead} />
    </div>
  );
}
