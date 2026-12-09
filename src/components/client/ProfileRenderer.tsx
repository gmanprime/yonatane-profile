'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { type ResolvedProfile } from '@/lib/types/profile.types';
import { ThemeProvider } from './ThemeProvider';
import { QRShareModal } from './QRShareModal';
import { ClientTelemetry } from './ClientTelemetry';
import { Hero, type Readout } from './osc/Hero';
import { TopBar } from './osc/TopBar';
import { buildSiteNav, isSocialSection, orderedSections } from './osc/nav';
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
import { ContactCard } from './osc/Contact';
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

  const socials = useMemo(
    () => profile.sections.find((sec) => isSocialSection(sec.type))?.items || [],
    [profile.sections]
  );

  const sections = useMemo(() => orderedSections(profile.sections), [profile.sections]);

  const nav = useMemo(
    () => buildSiteNav(profile, hash, portfolioArticles.length > 0),
    [profile, hash, portfolioArticles.length]
  );
  const { name, pdfUrl, blogPath } = nav;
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

  // Current role for the hero spec card: the entry marked "present", else the first one.
  const current = useMemo(() => {
    const sec = profile.sections.find((x) => ['experience', 'work'].includes(x.type.toLowerCase()));
    const items = sec?.items || [];
    const pick =
      items.find((it) => /present|current|now/i.test(str(it.data.period) || str(it.data.date))) || items[0];
    if (!pick) return null;
    const role = str(pick.data.position) || str(pick.data.name);
    return role ? { role, org: str(pick.data.company) || undefined } : null;
  }, [profile.sections]);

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

        <TopBar {...nav} onProfile onOpenQR={() => setShowQR(true)} />

        <Hero
          basics={profile.basics}
          summary={profile.summary}
          picture={profile.picture}
          fallbackName={name}
          readouts={readouts}
          current={current}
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

            <Section id="contact" index={++index} title="Contact">
              <ContactCard
                name={name}
                basics={profile.basics}
                socials={socials}
                onOpenShare={() => setShowQR(true)}
              />
            </Section>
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
