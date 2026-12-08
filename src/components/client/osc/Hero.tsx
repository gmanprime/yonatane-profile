"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatHref, formatUrlLabel } from "@/lib/utils/url";
import { CountUp, Typewriter } from "./HeroFx";
import { Icon, formatLocation, lede, str } from "./helpers";
import s from "../osc.module.css";

export interface Readout {
  value: string;
  unit?: string;
  label: string;
}

interface HeroProps {
  basics: Record<string, unknown>;
  summary?: string | null;
  picture?: Record<string, unknown> | null;
  fallbackName: string;
  readouts: Readout[];
  /** Current role, shown in the spec card. */
  current?: { role: string; org?: string } | null;
  focus: string[];
  pdfUrl: string;
  blogPath: string | null;
  statusText?: string;
  onOpenQR: () => void;
}

export function Hero({
  basics,
  summary,
  picture,
  fallbackName,
  readouts,
  current,
  focus,
  pdfUrl,
  blogPath,
  statusText = "Open to AI & systems roles",
  onOpenQR,
}: HeroProps) {
  const [imgError, setImgError] = useState(false);

  const name = str(basics.name) || fallbackName;
  const headline = str(basics.headline) || str(basics.label);
  const email = str(basics.email);
  const location = formatLocation(basics.location);
  const websiteHref = formatHref(basics.website || basics.url);
  const websiteLabel = formatUrlLabel(basics.website || basics.url);
  const pictureUrl = str(picture?.url) || str(basics.picture) || null;
  const objectPosition = str(picture?.objectPosition) || "center 22%";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : "";
  const first = words.join(" ");

  return (
    <header className={s.hero} id="top">
      <div className={`${s.container} ${s.heroGrid}`}>
        <div>
          <div
            className={`${s.heroEyebrow} ${s.enter}`}
            style={{ ["--d" as string]: "0ms" }}
          >
            <span className={s.statusPill}>
              <span className={s.led} aria-hidden="true" />
              {statusText}
            </span>
            {location && <span className={s.label}>{location}</span>}
          </div>

          <div
            className={`${s.heroIdentity} ${s.enter}`}
            style={{ ["--d" as string]: "80ms" }}
          >
            <div className={s.avatar}>
              {pictureUrl && !imgError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pictureUrl}
                  alt={name}
                  style={{ objectPosition }}
                  onError={() => setImgError(true)}
                />
              ) : (
                <span className={s.avatarInitials} aria-hidden="true">
                  {initials}
                </span>
              )}
            </div>
            <h1 className={s.heroName}>
              {first}
              {last && (
                <>
                  <br />
                  <span className={s.heroNameAccent}>{last}</span>
                </>
              )}
            </h1>
          </div>

          {headline && (
            <p
              className={`${s.heroHeadline} ${s.enter}`}
              style={{ ["--d" as string]: "180ms" }}
            >
              <Typewriter text={headline} delay={650} />
            </p>
          )}

          {focus.length > 0 ? (
            <div
              className={`${s.focus} ${s.enter}`}
              style={{ ["--d" as string]: "260ms" }}
            >
              <span className={s.label}>{"// Focus"}</span>
              <ul className={s.focusList}>
                {focus.map((f, i) => (
                  <li
                    key={f}
                    className={s.enter}
                    style={{ ["--d" as string]: `${300 + i * 60}ms` }}
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            summary && <p className={s.heroLede}>{lede(summary)}</p>
          )}

          <div
            className={`${s.heroCtas} ${s.enter}`}
            style={{ ["--d" as string]: "340ms" }}
          >
            <a href={pdfUrl} download className={`${s.btn} ${s.btnPrimary}`}>
              <Icon.Download />
              Download résumé
            </a>
            {blogPath && (
              <Link href={blogPath} className={s.btn}>
                <Icon.Book />
                Case studies
              </Link>
            )}
            <button type="button" onClick={onOpenQR} className={s.btn}>
              <Icon.QR />
              Share
            </button>
          </div>

          <div
            className={`${s.heroMeta} ${s.enter}`}
            style={{ ["--d" as string]: "400ms" }}
          >
            {email && (
              <a href={`mailto:${email}`} className={s.heroMetaItem}>
                <Icon.Mail />
                {email}
              </a>
            )}
            {websiteHref && (
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className={s.heroMetaItem}
              >
                <Icon.External />
                {websiteLabel}
              </a>
            )}
          </div>
        </div>

        <div
          className={`${s.scope} ${s.enterScope}`}
          aria-label="Profile snapshot"
        >
          <div className={s.scopeHeader}>
            <span>YE-01 · Spec sheet</span>
            <span className={s.scopeHeaderRight}>
              <span className={s.scopeRun}>● Online</span>
            </span>
          </div>

          {current && (
            <div className={s.nowRow}>
              <span className={s.label}>Now</span>
              <span className={s.nowRole}>{current.role}</span>
              {current.org && <span className={s.nowOrg}>@ {current.org}</span>}
            </div>
          )}

          {readouts.length > 0 && (
            <dl className={s.scopeReadouts}>
              {readouts.map((r, i) => (
                <div key={r.label} className={s.readout}>
                  <dt className={s.readoutLabel}>{r.label}</dt>
                  <dd className={s.readoutValue}>
                    <CountUp value={r.value} delay={500 + i * 120} />
                    {r.unit && <span>{r.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </header>
  );
}
