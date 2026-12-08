'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { type ResolvedProfile, type ResolvedProfileSection } from '@/lib/types/profile.types';
import { ThemeProvider } from './ThemeProvider';
import { QRShareModal } from './QRShareModal';
import { ClientTelemetry } from './ClientTelemetry';
import { Hero, type Readout } from './osc/Hero';
import { TopBar, type NavEntry } from './osc/TopBar';
import { Section } from './osc/Section';
import { ScrollTrace } from './osc/ScrollTrace';
import {
  AboutBody,
  EducationBody,
  ExperienceBody,
  LanguagesBody,
  LogBody,
  ProjectsBody,
  SkillsBody,
  type LinkedPortfolioArticle,
} from './osc/Sections';
import { earliestYear, pad2, str } from './osc/helpers';
import { OSC_THEME } from './osc/OscShell';
import s from './osc.module.css';

interface ProfileRendererProps {
  profile: ResolvedProfile;
  portfolioArticles?: Array<{
    id: string;
    title: string;
    subtitle: string | null;
    coverImageUrl: string | null;
    projectItemId: string | null;
  }>;
  hash?: string;
}

/** Preferred reading order; unknown/custom sections follow in their saved order. */
const ORDER = ['experience', 'work', 'projects', 'skills', 'education', 'certifications', 'awards', 'honors', 'publications', 'languages', 'volunteer'];

function navLabel(title: string) {
  return title.split(/\s*[&,/]\s*/)[0].trim() || title;
}

export const ProfileRenderer: React.FC<ProfileRendererProps> = ({ profile, portfolioArticles = [], hash }) => {
  const [showQR, setShowQR] = useState(false);

  const articleMap = useMemo(() => {
    const map: Record<string, LinkedPortfolioArticle> = {};
    for (const art of portfolioArticles) {
      const summary: LinkedPortfolioArticle = {
        id: art.id,
        title: art.title,
        subtitle: art.subtitle,
        coverImageUrl: art.coverImageUrl,
      };
      const links = (art as Record<string, unknown>).articleLinks as Array<{ sectionItemId: string; isPrimary?: boolean }> | undefined;
      if (Array.isArray(links)) {
        for (const l of links) {
          if (l.sectionItemId && (!map[l.sectionItemId] || l.isPrimary)) map[l.sectionItemId] = summary;
        }
      }
      if (art.projectItemId && !map[art.projectItemId]) map[art.projectItemId] = summary;
    }
    return map;
  }, [portfolioArticles]);

  const isSocial = (t: string) => ['profiles', 'social'].includes(t.toLowerCase());

  const socials = useMemo(
    () => profile.sections.find((sec) => isSocial(sec.type))?.items || [],
    [profile.sections]
  );

  const sections = useMemo(() => {
    const visible = profile.sections.filter((sec) => !isSocial(sec.type) && sec.items && sec.items.length > 0);
    const rank = (sec: ResolvedProfileSection) => {
      const i = ORDER.indexOf(sec.type.toLowerCase());
      return i === -1 ? ORDER.length : i;
    };
    return visible
      .map((sec, i) => ({ sec, i }))
      .sort((a, b) => rank(a.sec) - rank(b.sec) || a.i - b.i)
      .map((x) => x.sec);
  }, [profile.sections]);

  const name = str(profile.basics.name) || profile.profile.name || 'Yonatan Elias';
  const initials = name
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const isHash = Boolean(hash && hash !== 'default');
  const pdfUrl = `/api/v1/public/profile/${isHash ? hash : 'default'}/pdf`;
  const blogPath = portfolioArticles.length > 0 ? (isHash ? `/p/${hash}/blog` : '/portfolio') : null;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://yonatanelias.dpdns.org';
  const year = new Date().getFullYear();

  const readouts: Readout[] = useMemo(() => {
    const byType = (t: string) => profile.sections.find((sec) => sec.type.toLowerCase() === t)?.items || [];
    const out: Readout[] = [];
    const exp = byType('experience').length ? byType('experience') : byType('work');
    const first = earliestYear(exp);
    if (first && year - first > 0) out.push({ value: String(year - first), unit: '+', label: 'Years exp.' });
    const projects = byType('projects').length;
    if (projects) out.push({ value: pad2(projects), label: 'Projects' });
    if (portfolioArticles.length) out.push({ value: pad2(portfolioArticles.length), label: 'Articles' });
    const edu = byType('education').length;
    if (edu) out.push({ value: pad2(edu), label: edu === 1 ? 'Degree' : 'Degrees' });
    const langs = byType('languages').length;
    if (out.length < 4 && langs) out.push({ value: pad2(langs), label: 'Languages' });
    return out.slice(0, 4);
  }, [profile.sections, portfolioArticles.length, year]);

  const navEntries: NavEntry[] = useMemo(
    () => [
      ...(profile.summary ? [{ id: 'about', label: 'About' }] : []),
      ...sections.map((sec) => ({ id: sec.id, label: navLabel(sec.title) })),
    ],
    [profile.summary, sections]
  );

  // Hero focus chips: the skill category names (data-driven, no hardcoded claims)
  const focus = useMemo(() => {
    const skills = profile.sections.find((sec) => sec.type.toLowerCase() === 'skills')?.items || [];
    return skills.map((it) => str(it.data.name)).filter(Boolean).slice(0, 6);
  }, [profile.sections]);

  let index = 0;

  return (
    <ThemeProvider themeConfig={OSC_THEME}>
      <div className={s.root}>
        <a href="#main" className={s.skipLink}>
          Skip to content
        </a>
        <ClientTelemetry profileId={profile.profile.id} />

        <TopBar initials={initials} name={name} entries={navEntries} pdfUrl={pdfUrl} blogPath={blogPath} onOpenQR={() => setShowQR(true)} />

        <Hero
          basics={profile.basics}
          summary={profile.summary}
          picture={profile.picture}
          fallbackName={name}
          readouts={readouts}
          focus={focus}
          pdfUrl={pdfUrl}
          blogPath={blogPath}
          onOpenQR={() => setShowQR(true)}
        />

        <main id="main" className={s.main}>
          <div className={`${s.container} ${s.circuit}`}>
            <ScrollTrace />
            {profile.summary && (
              <Section id="about" index={++index} title="About">
                <AboutBody basics={profile.basics} summary={profile.summary} socials={socials} />
              </Section>
            )}

            {sections.map((sec) => {
              const type = sec.type.toLowerCase();
              let body: React.ReactNode;
              switch (type) {
                case 'experience':
                case 'work':
                  body = <ExperienceBody items={sec.items} />;
                  break;
                case 'education':
                  body = <EducationBody items={sec.items} />;
                  break;
                case 'projects':
                  body = <ProjectsBody items={sec.items} articleMap={articleMap} hash={hash} />;
                  break;
                case 'skills':
                  body = <SkillsBody items={sec.items} />;
                  break;
                case 'languages':
                  body = <LanguagesBody items={sec.items} />;
                  break;
                default:
                  body = <LogBody items={sec.items} type={type} />;
              }
              return (
                <Section key={sec.id} id={sec.id} index={++index} title={sec.title} count={sec.items.length}>
                  {body}
                </Section>
              );
            })}
          </div>
        </main>

        <footer className={s.footer}>
          <div className={`${s.container} ${s.footerInner}`}>
            <span>
              © {year}{' '}
              <Link href="/admin/login" className={s.footerOwner} title="Admin">
                {name}
              </Link>{' '}
              · EOF
            </span>
            <nav className={s.footerLinks} aria-label="Footer">
              <a href="#top">↑ Top</a>
              {blogPath && <Link href={blogPath}>Case studies</Link>}
              <a href={pdfUrl} download>
                Résumé.pdf
              </a>
            </nav>
          </div>
        </footer>

        <QRShareModal
          url={currentUrl}
          name={name}
          basics={profile.basics}
          summary={profile.summary}
          isOpen={showQR}
          onClose={() => setShowQR(false)}
        />
      </div>
    </ThemeProvider>
  );
};
