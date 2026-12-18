import React from 'react';
import { MessageCircle, ArrowRight } from 'lucide-react';
import BottleSVG from './BottleSVG.jsx';
import {
  buildLivePricingSummary,
  buildWhatsAppLink,
  safeExternalUrl,
} from '../utils/safe.js';

export default function HeroBanner({ settings, products }) {
  const hero = settings.hero || {};
  const currency = settings.checkout?.currency || 'EGP';
  const liveSummary = hero.useLivePricingSummary
    ? buildLivePricingSummary(products, currency)
    : '';
  const subtitle = liveSummary || hero.subtitle || '';
  const primaryHref = safeExternalUrl(hero.primaryCtaHref, true) || '#same-scent';
  const whatsappUrl = buildWhatsAppLink(
    settings.checkout?.whatsappNumber,
    hero.secondaryCtaMessage || `Hello ${settings.brand?.name || 'CLAVO'}, I would like to order.`
  );

  return (
    <section
      id="top"
      className="hero-editorial rounded-2xl sm:rounded-3xl border border-clavo-border/80 p-5 sm:p-8 lg:p-10 shadow-sm overflow-hidden"
    >
      <div className="grid md:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="md:col-span-7 space-y-3.5 sm:space-y-4 text-center md:text-left">
          {hero.badge && (
            <span className="inline-block px-3 py-1 rounded-full bg-clavo-ivory/75 border border-clavo-gold/40 text-[10px] tracking-[0.22em] uppercase font-semibold text-clavo-burgundy">
              {hero.badge}
            </span>
          )}
          <h1 className="font-serif text-2xl sm:text-4xl lg:text-[42px] font-semibold text-clavo-dark leading-[1.15] tracking-tight">
            {hero.title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-clavo-dark/75 leading-relaxed max-w-xl mx-auto md:mx-0">
              {subtitle}
            </p>
          )}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center md:justify-start gap-2.5 pt-2">
            {hero.primaryCtaText && (
              <a
                href={primaryHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-clavo-olive text-clavo-cream text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] hover:opacity-90 transition shadow-sm"
              >
                <span>{hero.primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}
            {hero.secondaryCtaText && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-clavo-ivory/80 border border-clavo-burgundy/40 text-clavo-burgundy text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] hover:bg-clavo-burgundy hover:text-clavo-cream transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{hero.secondaryCtaText}</span>
              </a>
            )}
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="relative rounded-2xl bg-clavo-ivory/50 border border-clavo-border/70 overflow-hidden aspect-[4/3] flex items-center justify-center shadow-inner">
            {hero.image ? (
              <img
                src={hero.image}
                alt={`${settings.brand?.name || 'CLAVO'} signature collection`}
                className="w-full h-full object-cover"
              />
            ) : (
              <BottleSVG variant="duo" brandName={settings.brand?.name} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
