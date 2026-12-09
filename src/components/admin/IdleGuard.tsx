'use client';

import { useEffect, useRef, useState } from 'react';
import {
  IDLE_TIMEOUT_MS,
  IDLE_WARNING_MS,
  REMEMBER_COOKIE,
  SEEN_COOKIE,
  markAdminActive,
  readCookie,
} from '@/lib/auth/session-policy';
import styles from '@/app/admin/admin.module.css';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
const STAMP_EVERY_MS = 30_000;
const CHECK_EVERY_MS = 15_000;

/**
 * Client half of the admin idle policy (the proxy enforces it on every request).
 * Records activity, warns two minutes before the timeout, and signs out when
 * the session has been idle for 30 minutes. Does nothing for "Remember me".
 * The activity stamp is a cookie, so all open admin tabs share it.
 */
export function IdleGuard({ onExpire }: { onExpire: () => void }) {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const expired = useRef(false);

  useEffect(() => {
    if (readCookie(REMEMBER_COOKIE) === '1') return;

    let lastStamp = 0;
    const stamp = () => {
      const now = Date.now();
      if (now - lastStamp < STAMP_EVERY_MS) return;
      lastStamp = now;
      markAdminActive();
      setRemainingMs(null);
    };

    const check = () => {
      if (expired.current) return;
      const seen = Number(readCookie(SEEN_COOKIE));
      const left = Number.isFinite(seen) && seen > 0 ? seen + IDLE_TIMEOUT_MS - Date.now() : 0;
      if (left <= 0) {
        expired.current = true;
        onExpire();
      } else {
        setRemainingMs(left <= IDLE_WARNING_MS ? left : null);
      }
    };

    stamp();
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, stamp, { passive: true, capture: true }));
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(check, CHECK_EVERY_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, stamp, { capture: true }));
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [onExpire]);

  if (remainingMs === null) return null;
  const mins = Math.max(1, Math.ceil(remainingMs / 60_000));
  return (
    <div className={styles.idleBanner} role="status" aria-live="polite">
      You&rsquo;ll be signed out in about {mins} min due to inactivity. Move the mouse or press a key to stay signed in.
    </div>
  );
}
