import type { ResolvedProfile, ResolvedProfileSection } from '@/lib/types/profile.types';

/**
 * Shared site-navigation data. Pure functions (no React), so both the client
 * ProfileRenderer and server-rendered pages (case studies) can build the same
 * top bar.
 */

export interface NavEntry {
  id: string;
  label: string;
}

export interface SiteNavData {
  name: string;
  initials: string;
  entries: NavEntry[];
  pdfUrl: string;
  blogPath: string | null;
  /** Where the profile lives; section links on other pages go to `${homeHref}#id`. */
  homeHref: string;
}

/** Preferred reading order; unknown/custom sections follow in their saved order. */
const ORDER = ['experience', 'work', 'projects', 'skills', 'education', 'certifications', 'awards', 'honors', 'publications', 'languages', 'volunteer'];

export const isSocialSection = (type: string) => ['profiles', 'social'].includes(type.toLowerCase());

/** Visible (non-empty, non-social) sections in display order. */
export function orderedSections(sections: ResolvedProfileSection[]): ResolvedProfileSection[] {
  const visible = sections.filter((sec) => !isSocialSection(sec.type) && sec.items && sec.items.length > 0);
  const rank = (sec: ResolvedProfileSection) => {
    const i = ORDER.indexOf(sec.type.toLowerCase());
    return i === -1 ? ORDER.length : i;
  };
  return visible
    .map((sec, i) => ({ sec, i }))
    .sort((a, b) => rank(a.sec) - rank(b.sec) || a.i - b.i)
    .map((x) => x.sec);
}

/** "Certifications & Training" → "Certifications" for the compact nav. */
export function navLabel(title: string): string {
  return title.split(/\s*[&,/]\s*/)[0].trim() || title;
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function buildSiteNav(
  profile: ResolvedProfile | null,
  hash: string | undefined,
  hasPortfolio: boolean
): SiteNavData {
  const isHash = Boolean(hash && hash !== 'default');
  const basicsName = profile && typeof profile.basics.name === 'string' ? profile.basics.name : '';
  const name = basicsName || profile?.profile.name || 'Yonatan Elias';
  const entries: NavEntry[] = profile
    ? [
        ...(profile.summary ? [{ id: 'about', label: 'About' }] : []),
        ...orderedSections(profile.sections).map((sec) => ({ id: sec.id, label: navLabel(sec.title) })),
        { id: 'contact', label: 'Contact' },
      ]
    : [];

  return {
    name,
    initials: initialsOf(name),
    entries,
    pdfUrl: `/api/v1/public/profile/${isHash ? hash : 'default'}/pdf`,
    blogPath: hasPortfolio ? (isHash ? `/p/${hash}/blog` : '/portfolio') : null,
    homeHref: isHash ? `/p/${hash}` : '/',
  };
}
