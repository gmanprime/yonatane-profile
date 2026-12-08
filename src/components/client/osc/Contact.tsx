'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import type { ResolvedProfileItem } from '@/lib/types/profile.types';
import { buildContactDetails, downloadVCardFile, generateVCard } from '@/lib/utils/vcard';
import { Icon, NetworkIcon, formatLocation, itemHref, str } from './helpers';
import s from '../osc.module.css';

interface ContactProps {
  name: string;
  basics: Record<string, unknown>;
  socials: ResolvedProfileItem[];
  onOpenShare: () => void;
}

/**
 * Closing call-to-action: headline, primary links, contact rows and social tiles,
 * with a scannable vCard QR beside it. "More share options" opens the existing
 * QR share modal.
 */
export function ContactCard({ name, basics, socials, onOpenShare }: ContactProps) {
  const email = str(basics.email);
  const phone = str(basics.phone);
  const location = formatLocation(basics.location);
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState('');

  const links = socials
    .map((it) => ({ id: it.id, network: str(it.data.network) || 'Profile', href: itemHref(it.data) }))
    .filter((l) => l.href);
  const linkedin = links.find((l) => /linkedin/i.test(l.network));
  const github = links.find((l) => /github/i.test(l.network));

  const vcard = useMemo(() => {
    const url = typeof window === 'undefined' ? '' : window.location.origin + window.location.pathname;
    // No bio note: a lighter vCard gives a sparser QR that scans reliably from a screen.
    return generateVCard(buildContactDetails(name, basics, '', url));
  }, [name, basics]);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(vcard, { width: 320, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0a0c0b', light: '#f4f5f1' } })
      .then((d) => alive && setQr(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [vcard]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  const saveContact = () => downloadVCardFile(vcard, `${name.replace(/[^a-zA-Z0-9]+/g, '_')}_Contact.vcf`);

  const primary = linkedin
    ? { href: linkedin.href, label: 'Connect on LinkedIn', external: true }
    : email
      ? { href: `mailto:${email}`, label: 'Send an email', external: false }
      : null;
  const secondary = github ? { href: github.href, label: 'View GitHub', external: true } : null;

  return (
    <div className={s.contactCard}>
      <div className={s.contactMain}>
        <h3 className={s.contactTitle}>
          Let&rsquo;s build something meaningful together<span>.</span>
        </h3>
        <p className={s.contactSub}>Have a project, role or research collaboration in mind? Let&rsquo;s talk.</p>

        {(primary || secondary) && (
          <div className={s.contactCtas}>
            {primary && (
              <a
                href={primary.href}
                className={`${s.btn} ${s.btnPrimary}`}
                {...(primary.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {primary.label}
                <Icon.External />
              </a>
            )}
            {secondary && (
              <a href={secondary.href} target="_blank" rel="noopener noreferrer" className={s.btn}>
                {secondary.label}
                <Icon.External />
              </a>
            )}
          </div>
        )}

        <dl className={s.contactRows}>
          {email && (
            <div className={s.contactRow}>
              <dt>
                <Icon.Mail />
                Email
              </dt>
              <dd>
                <a href={`mailto:${email}`}>{email}</a>
                <button type="button" className={s.copyBtn} onClick={copyEmail} aria-label="Copy email address">
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </dd>
            </div>
          )}
          {phone && (
            <div className={s.contactRow}>
              <dt>
                <Icon.Phone />
                Phone
              </dt>
              <dd>
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
              </dd>
            </div>
          )}
          {location && (
            <div className={s.contactRow}>
              <dt>
                <Icon.Pin />
                Location
              </dt>
              <dd>{location}</dd>
            </div>
          )}
        </dl>

        {links.length > 0 && (
          <div className={s.contactSocials}>
            {links.map((l) => (
              <a key={l.id} href={l.href} target="_blank" rel="noopener noreferrer" className={s.contactSocial}>
                <NetworkIcon network={l.network} />
                <span>{l.network}</span>
                <Icon.External />
              </a>
            ))}
          </div>
        )}
      </div>

      <aside className={s.contactQr} aria-label="Scan to save contact">
        <span className={s.label}>Scan · save contact</span>
        <div className={s.qrFrame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr ? <img src={qr} alt={`QR code with ${name}'s contact card`} /> : null}
        </div>
        <p className={s.qrHint}>Point a phone camera here to add {name.split(' ')[0]} to contacts.</p>
        <div className={s.qrActions}>
          <button type="button" className={`${s.btn} ${s.btnSmall}`} onClick={saveContact}>
            <Icon.Download />
            Save .vcf
          </button>
          <button type="button" className={`${s.btn} ${s.btnSmall}`} onClick={onOpenShare}>
            <Icon.QR />
            Share
          </button>
        </div>
      </aside>
    </div>
  );
}
