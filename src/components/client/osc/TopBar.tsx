'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from './helpers';
import s from '../osc.module.css';

export interface NavEntry {
  id: string;
  label: string;
}

interface TopBarProps {
  initials: string;
  name: string;
  entries: NavEntry[];
  pdfUrl: string;
  blogPath: string | null;
  onOpenQR: () => void;
}

export function TopBar({ initials, name, entries, pdfUrl, blogPath, onOpenQR }: TopBarProps) {
  const [active, setActive] = useState<string | null>(null);

  // Highlight the section currently crossing the upper third of the viewport
  useEffect(() => {
    const els = entries
      .map((e) => document.getElementById(e.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (records) => {
        const hit = records
          .filter((r) => r.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-35% 0px -60% 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [entries]);

  // Keep the active link visible in the horizontally scrolling nav.
  // Scroll only the nav strip; scrollIntoView would also move the page.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!active || !nav || nav.scrollWidth <= nav.clientWidth) return;
    const link = nav.querySelector<HTMLElement>(`[data-nav="${CSS.escape(active)}"]`);
    if (!link) return;
    const target = link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2;
    nav.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [active]);

  return (
    <div className={s.topBar}>
      <div className={`${s.container} ${s.topBarInner}`}>
        <a href="#top" className={s.brand} aria-label={`${name}, back to top`}>
          <span className={s.chip}>{initials}</span>
          <span className={s.brandText}>
            <strong>{name.toLowerCase().replace(/\s+/g, '.')}</strong>
          </span>
        </a>

        <nav ref={navRef} className={s.nav} aria-label="Sections">
          {entries.map((e) => (
            <a
              key={e.id}
              href={`#${e.id}`}
              data-nav={e.id}
              className={`${s.navLink} ${active === e.id ? s.navLinkActive : ''}`}
              aria-current={active === e.id ? 'true' : undefined}
            >
              {e.label}
            </a>
          ))}
          {blogPath && (
            <Link href={blogPath} className={s.navLink}>
              Writing ↗
            </Link>
          )}
        </nav>

        <div className={s.topActions}>
          <button type="button" onClick={onOpenQR} className={`${s.btn} ${s.btnSmall}`} aria-label="Share profile">
            <Icon.QR />
            <span className={s.btnLabel}>Share</span>
          </button>
          <a href={pdfUrl} download className={`${s.btn} ${s.btnSmall} ${s.btnPrimary}`} aria-label="Download résumé PDF">
            <Icon.Download />
            <span className={s.btnLabel}>Résumé</span>
          </a>
        </div>
      </div>
      <div className={s.progress} data-scroll-progress aria-hidden="true" />
    </div>
  );
}
