import React, { useState } from 'react';
import { Sparkles, ShoppingBag } from 'lucide-react';
import BottleSVG from './BottleSVG.jsx';
import { formatMoney } from '../utils/safe.js';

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
    <section id="same-scent" className="pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          {compSettings.eyebrow && (
            <span className="text-[10px] uppercase tracking-[0.22em] font-bold text-clavo-burgundy">
              {compSettings.eyebrow}
            </span>
          )}
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-clavo-dark">
            {compSettings.title || 'Same Scent, Less Budget'}
          </h2>
          {compSettings.subtitle && (
            <p className="text-xs text-stone-500 mt-0.5">{compSettings.subtitle}</p>
          )}
        </div>

        <div className="inline-flex p-1 rounded-full bg-stone-200/70 self-start">
          <button
            type="button"
            onClick={() => setTab('men')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
              tab === 'men' ? 'bg-clavo-dark text-white shadow-sm' : 'text-stone-700'
            }`}
          >
            {compSettings.menLabel || 'Men'} ({menList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('women')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
              tab === 'women' ? 'bg-clavo-dark text-white shadow-sm' : 'text-stone-700'
            }`}
          >
            {compSettings.womenLabel || 'Women'} ({womenList.length})
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-stone-500">
          No comparisons added for this tab yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-stone-200/90 p-3.5 shadow-sm hover:shadow-md transition"
              >
                <div className="grid grid-cols-2 gap-3">
                  {/* CLAVO Slot */}
                  <div className="relative rounded-xl bg-clavo-sand aspect-square overflow-hidden flex items-center justify-center border border-clavo-gold/30">
                    {item.clavoImage ? (
                      <img
                        src={item.clavoImage}
                        alt={item.clavoName}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BottleSVG variant={item.variant} brandName={brandName} />
                    )}
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-clavo-burgundy text-white text-[9px] font-bold">
                      {brandName}
                    </span>
                    {savingsPct > 0 && (
                      <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[9px] font-bold shadow-sm">
                        Save {savingsPct}%
                      </span>
                    )}
                  </div>

                  {/* Reference Slot */}
                  <div className="relative rounded-xl bg-stone-100 aspect-square overflow-hidden flex items-center justify-center border border-stone-200">
                    {item.origImage ? (
                      <img
                        src={item.origImage}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-3">
                        <Sparkles className="w-6 h-6 mx-auto mb-1.5 text-clavo-gold" />
                        <div className="text-[11px] font-semibold text-stone-600">{item.name}</div>
                      </div>
                    )}
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-stone-800 text-white text-[9px] font-bold">
                      Retail
                    </span>
                  </div>
                </div>

                <div className="vip-ticket mt-3 rounded-xl bg-clavo-cream border border-stone-200 px-4 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-clavo-dark truncate">
                      {item.clavoName}
                    </div>
                    <div className="text-sm font-extrabold text-clavo-burgundy">
                      {formatMoney(item.clavoPrice, currency)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-stone-500">{item.name}</div>
                    <div className="text-xs font-bold text-stone-400 line-through">
                      {formatMoney(item.origPrice, currency)}
                    </div>
                  </div>
                </div>

                {linked && (
                  <button
                    type="button"
                    disabled={!linked.inStock}
                    onClick={() => onOrderComparison(linked, item)}
                    className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-clavo-dark text-white text-[11px] font-bold hover:opacity-90 disabled:opacity-40 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-clavo-gold" />
                    <span>Order {item.clavoName}</span>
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
