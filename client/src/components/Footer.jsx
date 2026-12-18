import React from 'react';
import { buildWhatsAppLink, safeExternalUrl } from '../utils/safe.js';

export default function Footer({ settings }) {
  const footer = settings.footer || {};
  const waHref = buildWhatsAppLink(settings.checkout?.whatsappNumber);
  const instagram = safeExternalUrl(footer.instagramUrl);
  const tiktok = safeExternalUrl(footer.tiktokUrl);
  const facebook = safeExternalUrl(footer.facebookUrl);
  const socials = [
    instagram && { label: 'Instagram', url: instagram },
    tiktok && { label: 'TikTok', url: tiktok },
    facebook && { label: 'Facebook', url: facebook },
  ].filter(Boolean);

  return (
    <footer className="mt-14 border-t border-clavo-border bg-clavo-surface/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-clavo-dark/70">
        <div className="text-center sm:text-left space-y-1">
          <div className="font-serif font-medium text-sm text-clavo-burgundy tracking-[0.22em] uppercase">
            {footer.title || 'CLAVO PERFUMES'}
          </div>
          <div>
            {footer.tagline && <span>{footer.tagline} • </span>}
            WhatsApp:{' '}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-clavo-burgundy font-semibold hover:underline"
            >
              {footer.whatsappLabel || settings.checkout?.whatsappNumber}
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center sm:items-end gap-1.5">
          {socials.length > 0 && (
            <div className="flex items-center gap-4 uppercase tracking-[0.16em] text-[10px]">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-clavo-dark/80 font-semibold hover:text-clavo-burgundy transition"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
          <p className="text-[11px] text-clavo-dark/55">
            © {new Date().getFullYear()} {footer.copyright || 'CLAVO Eau de Parfum. All rights reserved.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
