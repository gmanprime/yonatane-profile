'use client';

import React, { useEffect, useRef, useState } from 'react';
import { pad2 } from './helpers';
import s from '../osc.module.css';

interface SectionProps {
  id: string;
  index: number;
  title: string;
  count?: number;
  children: React.ReactNode;
}

/** A page section with a schematic-style header: [U03] Title ───────○ 04 */
export function Section({ id, index, title, count, children }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`${s.section} ${s.reveal} ${shown ? s.revealIn : ''}`}
      aria-labelledby={`h-${id}`}
    >
      <div className={s.sectionHead}>
        <span className={s.railNode} data-rail-node aria-hidden="true" />
        <span className={s.refDes} aria-hidden="true">
          U{pad2(index)}
        </span>
        <h2 id={`h-${id}`} className={s.sectionTitle}>
          {title}
        </h2>
        <span className={s.sectionTrace} aria-hidden="true" />
        {typeof count === 'number' && (
          <span className={s.sectionCount} aria-label={`${count} entries`}>
            [{pad2(count)}]
          </span>
        )}
      </div>
      {children}
    </section>
  );
}
