import React from 'react';
import { Heart, Plus, Star, Truck } from 'lucide-react';
import BottleSVG from './BottleSVG.jsx';
import { BADGE_TONE_CLASSES, formatMoney } from '../utils/safe.js';

export default function ProductCard({
  product,
  brandName,
  currency,
  catalogSettings,
  isSaved,
  onToggleSave,
  onOpen,
  onQuickAdd,
}) {
  const basePrice = product.sizes?.[0]?.price ?? 0;
  const badgeClass = BADGE_TONE_CLASSES[product.badgeTone] || BADGE_TONE_CLASSES.dark;

  return (
    <article className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col group">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(product);
          }
        }}
        className="relative bg-clavo-sand aspect-square flex items-center justify-center overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-clavo-burgundy"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
          />
        ) : (
          <BottleSVG
            variant={product.variant}
            brandName={brandName}
            className="w-full h-full p-2 group-hover:scale-[1.03] transition duration-300"
          />
        )}

        {product.badge && (
          <span
            className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${badgeClass}`}
          >
            {product.badge}
          </span>
        )}

        {!product.inStock && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-black/70 text-white text-[11px] font-bold uppercase tracking-widest py-1.5 text-center">
            Out of Stock
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(product.slug);
          }}
          aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          aria-pressed={isSaved}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 text-stone-500 flex items-center justify-center shadow hover:scale-105 transition"
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-600 text-rose-600' : ''}`} />
        </button>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          aria-label={`Quick add ${product.name} to bag`}
          className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white text-clavo-dark border border-stone-200 flex items-center justify-center shadow hover:bg-clavo-dark hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div
        className="p-3 flex flex-col flex-1 cursor-pointer"
        onClick={() => onOpen(product)}
      >
        <h3 className="text-xs sm:text-sm font-bold text-clavo-dark line-clamp-2 min-h-[2.4em]">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-clavo-cream text-amber-700 font-bold">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
          <span className="text-stone-400">({product.reviewsCount || 0})</span>
        </div>

        <div className="mt-1.5 text-sm sm:text-base font-extrabold text-clavo-dark">
          {formatMoney(basePrice, currency)}
        </div>

        {product.tags?.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.tags.map((tag, i) => (
              <span
                key={`${tag}-${i}`}
                className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {catalogSettings?.showDeliveryBadge && (
          <div className="mt-auto pt-2.5">
            <div className="inline-flex items-center rounded-full overflow-hidden text-[10px] font-semibold border border-clavo-gold/40">
              <span className="inline-flex items-center gap-1 bg-clavo-burgundy text-white px-2 py-0.5">
                <Truck className="w-2.5 h-2.5 text-clavo-gold" />
                {catalogSettings.deliveryPrimaryText || 'Express'}
              </span>
              {catalogSettings.deliverySecondaryText && (
                <span className="bg-clavo-cream text-clavo-dark px-2 py-0.5">
                  {catalogSettings.deliverySecondaryText}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
