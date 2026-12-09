/**
 * Admin session policy: sign out after 30 minutes without activity, unless the
 * user ticked "Remember me" at login (then the session lasts until they log out).
 *
 * Two small cookies carry the policy so both the proxy (server) and the admin
 * UI (client) can enforce it:
 *   - REMEMBER_COOKIE: "1" when the user chose to stay signed in.
 *   - SEEN_COOKIE: epoch ms of the last user activity in the admin.
 * Neither is a secret; the Supabase auth cookies remain the credential.
 */

export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const IDLE_WARNING_MS = 2 * 60 * 1000;

export const REMEMBER_COOKIE = 'ye_admin_remember';
export const SEEN_COOKIE = 'ye_admin_seen';

const ONE_YEAR_S = 60 * 60 * 24 * 365;

/** True when a non-remembered session has gone idle for longer than the timeout. */
export function isIdleExpired(remember: string | undefined, seen: string | undefined, now = Date.now()): boolean {
  if (remember === '1') return false;
  const last = Number(seen);
  // No activity stamp means the session predates this policy or was tampered with.
  if (!seen || !Number.isFinite(last)) return true;
  return now - last > IDLE_TIMEOUT_MS;
}

/* ---------------- client helpers (browser only) ---------------- */

function writeCookie(name: string, value: string, maxAge: number) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function readCookie(name: string): string | undefined {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : undefined;
}

/** Call right after a successful login, before navigating into the admin. */
export function startAdminSession(remember: boolean) {
  if (remember) writeCookie(REMEMBER_COOKIE, '1', ONE_YEAR_S);
  else writeCookie(REMEMBER_COOKIE, '', 0);
  markAdminActive();
}

/** Record user activity (throttle calls on the caller side). */
export function markAdminActive() {
  writeCookie(SEEN_COOKIE, String(Date.now()), ONE_YEAR_S);
}

export function clearAdminSession() {
  writeCookie(REMEMBER_COOKIE, '', 0);
  writeCookie(SEEN_COOKIE, '', 0);
}
