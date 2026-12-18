import React, { useState } from 'react';
import { Sparkles, ShoppingBag } from 'lucide-react';
import { formatMoney, getStudioImage } from '../utils/safe.js';

export default function ComparisonSection({
  settings,
  comparisons,
  products,
  onOrderComparison,
}) {
  const [tab, setTab] = useState('men');
  const compSettings = settings.comparison || {};
  if (compSettings.enabled === false) return null;

  const menList = comparisons?.men || [];
  const womenList = comparisons?.women || [];
  if (!menList.length && !womenList.length) return null;

  const currency = settings.checkout?.currency || 'EGP';
  const brandName = settings.brand?.name || 'CLAVO';
  const list = tab === 'men' ? menList : womenList;

  return (
    <section id="same-scent" className="pt-8 border-t border-clavo-border/80">
      <div className="text-center space-y-2 mb-6">
        {compSettings.eyebrow && (
          <span className="text-[10px] uppercase tracking-[0.3em] font-semibold text-clavo-burgundy">
            {compSettings.eyebrow}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl font-serif font-medium uppercase tracking-[0.14em] text-clavo-dark">
          {compSettings.title || 'Same Scent, Less Budget'}
        </h2>
        {compSettings.subtitle && (
          <p className="text-xs text-clavo-dark/65 max-w-lg mx-auto">{compSettings.subtitle}</p>
        )}

        <div className="inline-flex items-center gap-6 pt-3 border-b border-clavo-border">
          <button
            type="button"
            onClick={() => setTab('men')}
            className={`pb-2 text-xs uppercase tracking-[0.2em] font-semibold border-b-2 transition -mb-px ${
              tab === 'men'
                ? 'border-clavo-burgundy text-clavo-burgundy'
                : 'border-transparent text-clavo-dark/55 hover:text-clavo-dark'
            }`}
          >
            {compSettings.menLabel || 'Men'} ({menList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('women')}
            className={`pb-2 text-xs uppercase tracking-[0.2em] font-semibold border-b-2 transition -mb-px ${
              tab === 'women'
                ? 'border-clavo-burgundy text-clavo-burgundy'
                : 'border-transparent text-clavo-dark/55 hover:text-clavo-dark'
            }`}
          >
            {compSettings.womenLabel || 'Women'} ({womenList.length})
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-clavo-surface border border-clavo-border p-8 text-center text-xs text-clavo-dark/60">
          No comparisons added for this tab yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {list.map((item) => {
            const savingsPct =
              item.origPrice > 0 && item.origPrice > item.clavoPrice
                ? Math.round(((item.origPrice - item.clavoPrice) / item.origPrice) * 100)
                : 0;
            const linked =
              (item.linkedProductSlug &&
                products.find((p) => p.slug === item.linkedProductSlug)) ||
              products.find((p) => p.category === 'Singles') ||
              null;
            const clavoImg = item.clavoImage || getStudioImage(item.linkedProductSlug, item.variant);

            return (
              <div
                key={item.id}
                className="bg-clavo-surface border border-clavo-border/80 p-3.5 sm:p-4 min-w-0"
              >
                <div className="grid grid-cols-2 gap-3">
                  {/* CLAVO Slot */}
                  <div className="relative bg-clavo-sand aspect-square overflow-hidden border border-clavo-border">
                    <img
                      src={clavoImg}
                      alt={item.clavoName}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 bg-clavo-burgundy text-[#F2E5D5] text-[9px] font-semibold tracking-[0.16em] uppercase">
                      {brandName}
                    </span>
                    {savingsPct > 0 && (
                      <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 bg-clavo-olive text-[#F2E5D5] text-[9px] font-semibold tracking-wider uppercase">
                        Save {savingsPct}%
                      </span>
                    )}
                  </div>

                  {/* Reference Slot */}
                  <div className="relative bg-clavo-cream aspect-square overflow-hidden flex items-center justify-center border border-clavo-border">
                    {item.origImage ? (
                      <img
                        src={item.origImage}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-3">
                        <Sparkles className="w-6 h-6 mx-auto mb-2 text-clavo-gold" />
                        <div className="text-xs font-serif uppercase tracking-[0.1em] text-clavo-dark/80 leading-snug">
                          {item.name}
                        </div>
                      </div>
                    )}
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 bg-clavo-dark text-[#F2E5D5] text-[9px] font-semibold tracking-[0.16em] uppercase">
                      Retail
                    </span>
                  </div>
                </div>

                <div className="vip-ticket mt-3 bg-clavo-cream border border-clavo-border px-4 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-serif uppercase tracking-[0.08em] text-clavo-dark truncate">
                      {item.clavoName}
                    </div>
                    <div className="text-sm font-bold text-clavo-burgundy">
                      {formatMoney(item.clavoPrice, currency)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-clavo-dark/60 truncate max-w-[120px] sm:max-w-none">
                      {item.name}
                    </div>
                    <div className="text-xs font-semibold text-clavo-dark/45 line-through">
                      {formatMoney(item.origPrice, currency)}
                    </div>
                  </div>
                </div>

                {linked && (
                  <button
                    type="button"
                    disabled={!linked.inStock}
                    onClick={() => onOrderComparison(linked, item)}
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 bg-clavo-olive text-[#F2E5D5] text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] hover:opacity-90 disabled:opacity-40 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span className="truncate">Order {item.clavoName}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
