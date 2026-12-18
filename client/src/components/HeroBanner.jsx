import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { safeExternalUrl } from '../utils/safe.js';

export default function HeroBanner({ settings }) {
  const hero = settings.hero || {};
  const slides = [
    {
      id: 'signature',
      title: 'A SCENT\nTHAT STAYS.',
      subtitle: 'Discover the signature collection.',
      ctaText: 'SHOP NOW',
      href: '#catalog',
      image: hero.image || '/images/hero-signature.jpg',
    },
    {
      id: 'olive',
      title: 'THE OLIVE\nEDITION.',
      subtitle: 'Refined depth, without the retail markup.',
      ctaText: 'EXPLORE',
      href: '#catalog',
      image: '/images/olive-edition.jpg',
    },
    {
      id: 'duo',
      title: 'SIGNATURE\nDUO OFFER.',
      subtitle: 'Any two 50 ml bottles at one bundle price.',
      ctaText: 'SHOP DUO',
      href: '#catalog',
      image: '/images/prod-duo.jpg',
    },
    {
      id: 'bridal',
      title: 'BRIDAL\nROYAL SET.',
      subtitle: 'Presented in our burgundy & gold keepsake box.',
      ctaText: 'DISCOVER',
      href: '#catalog',
      image: '/images/prod-bridal.jpg',
    },
  ];

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = slides[activeIdx];
  const primaryHref =
    activeIdx === 0
      ? safeExternalUrl(hero.primaryCtaHref, true) || '#catalog'
      : current.href;

  return (
    <section
      id="top"
      className="relative w-full min-h-[410px] sm:min-h-[480px] lg:min-h-[560px] bg-clavo-sand overflow-hidden border-b border-clavo-border/70"
    >
      {/* Full-bleed Studio Campaign Photography */}
      <img
        key={current.image}
        src={current.image}
        alt={current.title.replace('\n', ' ')}
        className="absolute inset-0 w-full h-full object-cover object-[72%_center] sm:object-right transition-opacity duration-500"
      />

      {/* Warm beige studio veil on the left for effortless editorial typography contrast */}
      <div className="absolute inset-0 hero-overlay pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 min-h-[410px] sm:min-h-[480px] lg:min-h-[560px] flex flex-col justify-center py-12">
        <div className="max-w-[260px] sm:max-w-md lg:max-w-lg space-y-4 sm:space-y-5">
          <h1 className="font-serif text-[34px] sm:text-5xl lg:text-6xl font-medium text-clavo-dark leading-[1.08] tracking-[0.04em] whitespace-pre-line uppercase">
            {current.title}
          </h1>

          <p className="text-[13px] sm:text-base text-clavo-dark/80 leading-relaxed max-w-[230px] sm:max-w-sm">
            {current.subtitle}
          </p>

          <div className="pt-2">
            <a
              href={primaryHref}
              className="inline-flex items-center gap-3 px-6 sm:px-7 py-3 bg-clavo-olive text-[#F2E5D5] text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] hover:opacity-90 transition shadow-sm"
            >
              <span>{current.ctaText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Centered editorial carousel dots matching screenshot */}
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2.5"
          role="tablist"
          aria-label="Campaign slides"
        >
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              aria-label={`Show slide ${idx + 1}: ${s.title.replace('\n', ' ')}`}
              onClick={() => setActiveIdx(idx)}
              className={`w-2 h-2 rounded-full border transition ${
                idx === activeIdx
                  ? 'bg-clavo-dark border-clavo-dark scale-110'
                  : 'bg-transparent border-clavo-dark/60 hover:border-clavo-dark'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
