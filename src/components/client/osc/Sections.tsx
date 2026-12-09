'use client';

import React from 'react';
import Link from 'next/link';
import type { ResolvedProfileItem } from '@/lib/types/profile.types';
import { formatHref, formatUrlLabel } from '@/lib/utils/url';
import { Icon, NetworkIcon, Rich, arr, formatLocation, itemHref, pad2, str } from './helpers';
import s from '../osc.module.css';

export interface LinkedPortfolioArticle {
  id: string;
  title: string;
  subtitle: string | null;
  coverImageUrl: string | null;
}

type Items = { items: ResolvedProfileItem[] };

/* ==========================================================================
   ABOUT  — summary + pinout table + socials
   ========================================================================== */

export function AboutBody({
  basics,
  summary,
  socials,
}: {
  basics: Record<string, unknown>;
  summary: string;
  socials: ResolvedProfileItem[];
}) {
  const rows: Array<{ k: string; v: React.ReactNode }> = [];
  const email = str(basics.email);
  const phone = str(basics.phone);
  const location = formatLocation(basics.location);
  const websiteHref = formatHref(basics.website || basics.url);

  if (email) rows.push({ k: 'Email', v: <a href={`mailto:${email}`}>{email}</a> });
  if (phone) rows.push({ k: 'Phone', v: <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a> });
  if (location) rows.push({ k: 'Based', v: location });
  if (websiteHref)
    rows.push({
      k: 'Web',
      v: (
        <a href={websiteHref} target="_blank" rel="noopener noreferrer">
          {formatUrlLabel(basics.website || basics.url)}
        </a>
      ),
    });

  const custom = (basics.customFields as Array<Record<string, unknown>>) || [];
  for (const cf of custom) {
    const text = str(cf.text) || str(cf.value);
    if (!text) continue;
    const icon = str(cf.icon).toLowerCase();
    const key =
      str(cf.name) ||
      (icon.includes('calendar') ? 'Born' : icon.includes('address') || /citizen/i.test(text) ? 'Status' : icon.includes('compass') || icon.includes('map') ? 'Origin' : 'Info');
    const href = formatHref(cf.link || cf.url);
    rows.push({
      k: key,
      v: href ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {text}
        </a>
      ) : (
        text
      ),
    });
  }

  return (
    <div className={s.aboutGrid}>
      <Rich html={summary} className={`${s.aboutText}`} />

      <div className={s.pinout}>
        <div className={s.pinoutHead}>
          <span className={s.label}>Pinout · Contact</span>
          <span className={s.label} style={{ color: 'var(--ok)' }}>
            ● VCC
          </span>
        </div>
        <table className={s.pinoutTable}>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.k + i}>
                <th scope="row">
                  <span className={s.pinNum}>{pad2(i + 1)}</span>
                  {r.k}
                </th>
                <td>{r.v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {socials.length > 0 && (
          <div className={s.socialRow}>
            {socials.map((it) => {
              const network = str(it.data.network) || 'Profile';
              const username = str(it.data.username);
              const href = itemHref(it.data);
              const content = (
                <>
                  <NetworkIcon network={network} />
                  {username ? `@${username}` : network}
                </>
              );
              return href ? (
                <a key={it.id} href={href} target="_blank" rel="noopener noreferrer" className={s.social} aria-label={`${network}: ${username || href}`}>
                  {content}
                </a>
              ) : (
                <span key={it.id} className={s.social}>
                  {content}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   EXPERIENCE — circuit trace timeline
   ========================================================================== */

export function ExperienceBody({ items }: Items) {
  return (
    <ol className={s.trace} style={{ listStyle: 'none', margin: 0 }}>
      {items.map((it, i) => {
        const d = it.data;
        const company = str(d.company) || str(d.name);
        const position = str(d.position);
        const period = str(d.period) || str(d.date);
        const location = str(d.location);
        const href = itemHref(d);
        const desc = str(d.description) || str(d.summary);
        const roles = arr(d.roles);
        const tags = arr(d.tags).length ? arr(d.tags) : arr(d.keywords);
        const current = i === 0 && /present|current|now/i.test(period);

        return (
          <li key={it.id} className={s.traceItem}>
            <span className={`${s.pad} ${current || i === 0 ? s.padActive : ''}`} aria-hidden="true" />
            <div className={s.traceCard}>
              <div className={s.tracePeriod}>
                {period}
                {location && <span className={s.traceLoc}>{location}</span>}
              </div>
              <div>
                <h3 className={s.traceRole}>{position || company}</h3>
                {position && company &&
                  (href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={s.traceOrg}>
                      @ {company}
                      <Icon.External />
                    </a>
                  ) : (
                    <div className={s.traceOrg}>@ {company}</div>
                  ))}
                <Rich html={desc} className={s.rich} />
                {roles.length > 0 && (
                  <ul className={s.subRoles}>
                    {roles.map((r, k) => (
                      <li key={k}>{r}</li>
                    ))}
                  </ul>
                )}
                {tags.length > 0 && (
                  <div className={s.tags}>
                    {tags.map((t) => (
                      <span key={t} className={s.tag}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ==========================================================================
   EDUCATION
   ========================================================================== */

export function EducationBody({ items }: Items) {
  return (
    <div className={items.length > 1 ? s.grid2 : undefined}>
      {items.map((it) => {
        const d = it.data;
        const school = str(d.school) || str(d.institution);
        const degree = str(d.degree) || str(d.studyType);
        const area = str(d.area);
        const period = str(d.period) || str(d.date);
        const location = str(d.location);
        const grade = str(d.grade) || str(d.score) || str(d.gpa);
        const href = itemHref(d);
        const desc = str(d.description) || str(d.summary);
        const courses = arr(d.courses);
        const isThesis = /thesis|dissertation/i.test(desc);
        const title = [degree, area && !degree.toLowerCase().includes(area.toLowerCase()) ? `in ${area}` : '']
          .filter(Boolean)
          .join(' ');

        return (
          <article key={it.id} className={s.card}>
            <div className={s.cardTop}>
              <div style={{ minWidth: 0 }}>
                <h3 className={s.cardTitle}>{title || school}</h3>
                {school &&
                  (href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={s.cardSub} style={{ display: 'inline-block', textDecoration: 'none' }}>
                      {school} ↗
                    </a>
                  ) : (
                    <div className={s.cardSub}>{school}</div>
                  ))}
              </div>
              {period && <span className={s.cardDate}>{period}</span>}
            </div>
            {(grade || location) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
                {grade && <span className={s.grade}>★ {grade}</span>}
                {location && (
                  <span className={s.label} style={{ marginTop: '0.75rem' }}>
                    {location}
                  </span>
                )}
              </div>
            )}
            {desc && <Rich html={desc} className={`${s.rich} ${isThesis ? s.thesis : s.cardBody}`} />}
            {courses.length > 0 && (
              <div className={s.tags}>
                {courses.map((c) => (
                  <span key={c} className={s.tag}>
                    {c}
                  </span>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   PROJECTS
   ========================================================================== */

function projectDomain(text: string): string | null {
  const n = text.toLowerCase();
  if (/u-net|gan\b|super-resolution|deep learning|neural|pytorch|tensorflow/.test(n)) return 'Deep learning';
  if (/induction|microcontroller|embedded|firmware|inverter|pcb|circuit|power electronics/.test(n)) return 'Embedded hardware';
  if (/gis|geospatial|qgis|geopandas|spatial/.test(n)) return 'Geospatial';
  if (/obsidian|mesh|sync|tailscale|p2p/.test(n)) return 'Distributed systems';
  if (/server|ingress|docker|kubernetes|devops|homelab/.test(n)) return 'Infrastructure';
  if (/data|analytics|pipeline|etl/.test(n)) return 'Data engineering';
  return null;
}

export function ProjectsBody({
  items,
  articleMap,
  hash,
}: Items & { articleMap: Record<string, LinkedPortfolioArticle>; hash?: string }) {
  return (
    <div className={items.length >= 3 && items.length % 3 === 0 ? s.grid3 : s.grid2}>
      {items.map((it) => {
        const d = it.data;
        const name = str(d.name) || str(d.title) || 'Untitled project';
        const period = str(d.period) || str(d.date);
        const href = itemHref(d);
        const desc = str(d.description) || str(d.summary);
        const tags = arr(d.keywords).length ? arr(d.keywords) : arr(d.tags);
        const domain = str(d.metric) || str(d.category) || projectDomain(`${name} ${desc} ${tags.join(' ')}`);
        const article = articleMap[it.id];
        const articleHref = article ? (hash && hash !== 'default' ? `/p/${hash}/blog/${article.id}` : `/portfolio/${article.id}`) : null;

        return (
          <article key={it.id} id={`project-${it.id}`} className={s.card} style={{ scrollMarginTop: 80 }}>
            <div className={`${s.projectCover} ${article?.coverImageUrl ? '' : s.projectCoverSlim}`}>
              {article?.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={article.coverImageUrl} alt="" loading="lazy" />
              ) : (
                <div className={s.projectCoverPlaceholder}>
                  <Icon.Circuit />
                </div>
              )}
              {article && <span className={s.projectCoverBadge}>Case study</span>}
            </div>

            {domain && <span className={s.projectDomain}>{domain}</span>}
            <div className={s.cardTop}>
              <h3 className={s.cardTitle}>{name}</h3>
              {period && <span className={s.cardDate}>{period}</span>}
            </div>
            <div className={s.cardBody}>
              <Rich html={desc} className={s.rich} />
            </div>
            {tags.length > 0 && (
              <div className={s.tags}>
                {tags.map((t, k) => (
                  <span key={t} className={`${s.tag} ${k < 2 ? s.tagHot : ''}`}>
                    {t}
                  </span>
                ))}
              </div>
            )}
            {(articleHref || href) && (
              <div className={s.cardFoot}>
                {articleHref && (
                  <Link href={articleHref} className={`${s.linkBtn} ${s.linkBtnHot}`}>
                    <Icon.Book />
                    Read case study
                  </Link>
                )}
                {href && (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={s.linkBtn}>
                    <Icon.External />
                    {/github\.com/i.test(href) ? 'Source' : 'Visit'}
                  </a>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   SKILLS — IC packages
   ========================================================================== */

function parseLevel(raw: unknown): { pct: number | null; label: string | null } {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? parseFloat(raw) : NaN;
  if (!isNaN(n) && n > 0) {
    if (n <= 5) return { pct: (n / 5) * 100, label: `${n}/5` };
    const p = Math.min(100, n);
    return { pct: p, label: `${p}%` };
  }
  if (typeof raw === 'string' && raw.trim()) return { pct: null, label: raw };
  return { pct: null, label: null };
}

function Meter({ pct, segments = 10 }: { pct: number; segments?: number }) {
  const on = Math.round((pct / 100) * segments);
  return (
    <div className={s.meter} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className={`${s.meterSeg} ${i < on ? s.meterSegOn : ''}`} style={{ ['--s' as string]: i }} />
      ))}
    </div>
  );
}

export function SkillsBody({ items }: Items) {
  return (
    <div className={s.icGrid}>
      {items.map((it, i) => {
        const d = it.data;
        const name = str(d.name) || 'Skills';
        const keywords = arr(d.keywords);
        const { pct, label } = parseLevel(d.level ?? d.proficiency);
        const desc = str(d.description);

        return (
          <article key={it.id} className={s.ic}>
            <span className={s.icNotch} aria-hidden="true" />
            <div className={s.icHead}>
              <div>
                <div className={s.icPart}>IC-{pad2(i + 1)} · {keywords.length} PINS</div>
                <h3 className={s.icName}>{name}</h3>
              </div>
              {label && <span className={s.icLevel}>{label}</span>}
            </div>
            {pct !== null && <Meter pct={pct} />}
            {desc && <p className={s.icDesc}>{desc}</p>}
            {keywords.length > 0 && (
              <div className={s.icPins}>
                {keywords.map((k) => (
                  <span key={k} className={s.tag}>
                    {k}
                  </span>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   LANGUAGES — LED bar
   ========================================================================== */

function languageScore(d: Record<string, unknown>): { score: number; label: string } {
  if (typeof d.level === 'number' && d.level >= 1 && d.level <= 5) {
    const sc = Math.round(d.level);
    return { score: sc, label: ['Elementary', 'Limited working', 'Professional working', 'Full professional', 'Native / bilingual'][sc - 1] };
  }
  const t = `${str(d.fluency)} ${str(d.level)}`.toLowerCase();
  if (/native|mother|c2|bilingual/.test(t)) return { score: 5, label: 'Native / bilingual' };
  if (/c1|fluent|advanced|full professional/.test(t)) return { score: 4, label: 'Full professional' };
  if (/b2|independent|working|professional/.test(t)) return { score: 3, label: 'Professional working' };
  if (/b1|conversational|intermediate|limited/.test(t)) return { score: 2, label: 'Limited working' };
  if (/a1|a2|elementary|basic/.test(t)) return { score: 1, label: 'Elementary' };
  return { score: 4, label: str(d.fluency) || 'Proficient' };
}

export function LanguagesBody({ items }: Items) {
  return (
    <div className={s.langList}>
      {items.map((it) => {
        const d = it.data;
        const name = str(d.language) || str(d.name) || 'Language';
        const { score, label } = languageScore(d);
        return (
          <div key={it.id} className={s.lang}>
            <div className={s.langTop}>
              <span className={s.langName}>{name}</span>
              <span className={s.langLevel}>{str(d.fluency) || label}</span>
            </div>
            <div style={{ marginLeft: '-0.85rem' }} aria-label={`${name}: ${label}`}>
              <Meter pct={(score / 5) * 100} segments={5} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   LOG LIST — awards, certifications, publications, volunteer, custom
   ========================================================================== */

const LINK_LABEL: Record<string, string> = {
  awards: 'Details',
  honors: 'Details',
  certifications: 'Verify',
  publications: 'Read',
  volunteer: 'Visit',
};

export function LogBody({ items, type }: Items & { type: string }) {
  return (
    <div className={s.log}>
      {items.map((it) => {
        const d = it.data;
        const title = str(d.title) || str(d.name) || str(d.position) || str(d.organization);
        const sub =
          str(d.awarder) ||
          str(d.issuer) ||
          str(d.publisher) ||
          str(d.subtitle) ||
          (str(d.position) && str(d.organization) ? str(d.organization) : '');
        const date = str(d.date) || str(d.period);
        const desc = str(d.description) || str(d.summary);
        const tags = arr(d.keywords).length ? arr(d.keywords) : arr(d.tags);
        const href = itemHref(d);

        return (
          <article key={it.id} className={s.logRow}>
            <div className={s.logDate}>{date || '—'}</div>
            <div style={{ minWidth: 0 }}>
              {title && <h3 className={s.logTitle}>{title}</h3>}
              {sub && <div className={s.logSub}>{sub}</div>}
              {desc && <Rich html={desc} className={`${s.rich} ${s.logBody}`} />}
              {tags.length > 0 && (
                <div className={s.tags} style={{ marginTop: desc ? '0.75rem' : '0.6rem' }}>
                  {tags.map((t) => (
                    <span key={t} className={s.tag}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={`${s.linkBtn} ${s.logLink}`}>
                {LINK_LABEL[type] || 'Open'}
                <Icon.External />
              </a>
            ) : (
              <span />
            )}
          </article>
        );
      })}
    </div>
  );
}
