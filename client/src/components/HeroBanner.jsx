import React from 'react';
import { MessageCircle, ArrowDown } from 'lucide-react';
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
      className="hero-gradient rounded-3xl text-white p-5 sm:p-8 shadow-lg overflow-hidden"
    >
      <div className="grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-7 space-y-3.5">
          {hero.badge && (
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] tracking-[0.2em] uppercase font-semibold text-clavo-gold">
              {hero.badge}
            </span>
          )}
          <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
            {hero.title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-stone-100/90 leading-relaxed max-w-xl">
              {subtitle}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {hero.primaryCtaText && (
              <a
                href={primaryHref}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-clavo-dark text-xs font-bold hover:bg-clavo-cream transition shadow"
              >
                <span>{hero.primaryCtaText}</span>
                {primaryHref.startsWith('#') && <ArrowDown className="w-3.5 h-3.5" />}
              </a>
            )}
            {hero.secondaryCtaText && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/15 border border-white/30 text-white text-xs font-bold hover:bg-white/25 transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{hero.secondaryCtaText}</span>
              </a>
            )}
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="relative rounded-2xl bg-clavo-cream/10 border border-white/15 overflow-hidden aspect-[4/3] flex items-center justify-center">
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
