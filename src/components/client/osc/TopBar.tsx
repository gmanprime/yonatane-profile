'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from './helpers';
import type { SiteNavData } from './nav';
import { SmoothScroll } from './SmoothScroll';
import { BackToTop } from './BackToTop';
import { SiteTraces } from './HeroFx';
import s from '../osc.module.css';

export type { NavEntry } from './nav';

interface TopBarProps extends SiteNavData {
  /** True on the profile page itself: section links become in-page anchors. */
  onProfile?: boolean;
  /** Marks the "Writing" link as the current page. */
  current?: 'writing';
  /** Opens the share/QR modal. Omitted on pages without one. */
  onOpenQR?: () => void;
}

/** Scroll distance (px) before a direction change hides/shows the bar. */
const THRESHOLD = 6;
/** Always show the bar this close to the top of the page. */
const TOP_ZONE = 80;

export function TopBar({
  initials,
  name,
  entries,
  pdfUrl,
  blogPath,
  homeHref,
  onProfile = false,
  current,
  onOpenQR,
}: TopBarProps) {
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // Hide on scroll down, reveal on scroll up; also drive the progress bar.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;

    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - last;
      if (y < TOP_ZONE) {
        setHidden(false);
        last = y;
      } else if (dy > THRESHOLD) {
        setHidden(true);
        last = y;
      } else if (dy < -THRESHOLD) {
        setHidden(false);
        last = y;
      }

      const bar = progressRef.current;
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Highlight the section currently crossing the upper third of the viewport
  useEffect(() => {
    if (!onProfile) return;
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
  }, [entries, onProfile]);

  // Keep the active link visible in the horizontally scrolling nav.
  // Scroll only the nav strip; scrollIntoView would also move the page.
  useEffect(() => {
    const nav = navRef.current;
    if (!active || !nav || nav.scrollWidth <= nav.clientWidth) return;
    const link = nav.querySelector<HTMLElement>(`[data-nav="${CSS.escape(active)}"]`);
    if (!link) return;
    const target = link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2;
    nav.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [active]);

  const sectionHref = (id: string) => (onProfile ? `#${id}` : `${homeHref}#${id}`);

  return (
    <>
      {/* Page-level scroll chrome lives here because every public page renders TopBar. */}
      <SmoothScroll />
      <SiteTraces />
      <BackToTop />
      <div className={s.progress} ref={progressRef} aria-hidden="true" />
      <div className={`${s.topBar} ${hidden ? s.topBarHidden : ''}`}>
        <div className={`${s.container} ${s.topBarInner}`}>
          {onProfile ? (
            <a href="#top" className={s.brand} aria-label={`${name}, back to top`}>
              <span className={s.chip}>{initials}</span>
              <span className={s.brandText}>
                <strong>{name.toLowerCase().replace(/\s+/g, '.')}</strong>
              </span>
            </a>
          ) : (
            <Link href={homeHref} className={s.brand} aria-label={`${name}, profile`}>
              <span className={s.chip}>{initials}</span>
              <span className={s.brandText}>
                <strong>{name.toLowerCase().replace(/\s+/g, '.')}</strong>
              </span>
            </Link>
          )}

          <nav ref={navRef} className={s.nav} aria-label="Site">
            {entries.map((e) => (
              <a
                key={e.id}
                href={sectionHref(e.id)}
                data-nav={e.id}
                className={`${s.navLink} ${active === e.id ? s.navLinkActive : ''}`}
                aria-current={active === e.id ? 'true' : undefined}
              >
                {e.label}
              </a>
            ))}
            {blogPath && (
              <Link
                href={blogPath}
                className={`${s.navLink} ${current === 'writing' ? s.navLinkActive : ''}`}
                aria-current={current === 'writing' ? 'page' : undefined}
              >
                Writing{current === 'writing' ? '' : ' ↗'}
              </Link>
            )}
          </nav>

          <div className={s.topActions}>
            {onOpenQR && (
              <button type="button" onClick={onOpenQR} className={`${s.btn} ${s.btnSmall}`} aria-label="Share profile">
                <Icon.QR />
                <span className={s.btnLabel}>Share</span>
              </button>
            )}
            <a href={pdfUrl} download className={`${s.btn} ${s.btnSmall} ${s.btnPrimary}`} aria-label="Download résumé PDF">
              <Icon.Download />
              <span className={s.btnLabel}>Résumé</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
