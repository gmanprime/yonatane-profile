"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatHref, formatUrlLabel } from "@/lib/utils/url";
import { Waveform } from "./Waveform";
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
              {headline}
              <span className={s.cursor} aria-hidden="true" />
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
            <span>YE-SCOPE · 2CH</span>
            <span className={s.scopeHeaderRight}>
              <span className={s.scopeRun}>● RUN</span>
              <span>AUTO</span>
            </span>
          </div>

          <div className={s.scopeScreen} aria-hidden="true">
            <Waveform className={s.scopeWave} />
            <span className={`${s.signalLabel} ${s.scopeCh1}`}>CH1</span>
            <span className={`${s.signalLabel} ${s.scopeCh2}`}>CH2</span>
          </div>

          {readouts.length > 0 && (
            <dl className={s.scopeReadouts}>
              {readouts.map((r) => (
                <div key={r.label} className={s.readout}>
                  <dd className={s.readoutValue} style={{ margin: 0 }}>
                    {r.value}
                    {r.unit && <span>{r.unit}</span>}
                  </dd>
                  <dt className={s.readoutLabel}>{r.label}</dt>
                </div>
              ))}
            </dl>
          )}

          <div className={s.scopeKnobs} aria-hidden="true">
            <span className={s.label}>10 ms/div · 2 V/div</span>
            <span className={s.knobs}>
              <span
                className={s.knob}
                style={{ ["--rot" as string]: "-40deg" }}
              />
              <span
                className={s.knob}
                style={{ ["--rot" as string]: "25deg" }}
              />
              <span
                className={s.knob}
                style={{ ["--rot" as string]: "110deg" }}
              />
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
