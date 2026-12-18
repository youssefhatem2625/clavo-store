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
    <article className="bg-clavo-ivory rounded-2xl border border-clavo-border/80 overflow-hidden shadow-sm hover:shadow-md hover:border-clavo-gold/60 transition flex flex-col group min-w-0">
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
            className="w-full h-full px-3 pt-7 pb-3 sm:px-4 sm:pt-8 sm:pb-4 group-hover:scale-[1.03] transition duration-300"
          />
        )}

        {product.badge && (
          <span
            className={`absolute top-2 left-2 px-2 py-0.5 rounded-sm text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shadow-sm max-w-[70%] truncate ${badgeClass}`}
          >
            {product.badge}
          </span>
        )}

        {!product.inStock && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-clavo-dark/80 text-clavo-cream text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] py-1.5 text-center">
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
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-clavo-ivory/95 text-clavo-dark/60 flex items-center justify-center shadow-sm hover:scale-105 transition"
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-clavo-burgundy text-clavo-burgundy' : ''}`} />
        </button>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          aria-label={`Quick add ${product.name} to bag`}
          className="absolute bottom-2 right-2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-clavo-ivory text-clavo-dark border border-clavo-border flex items-center justify-center shadow-sm hover:bg-clavo-olive hover:text-clavo-cream hover:border-clavo-olive disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div
        className="p-2.5 sm:p-3.5 flex flex-col flex-1 cursor-pointer min-w-0"
        onClick={() => onOpen(product)}
      >
        <h3 className="text-xs sm:text-sm font-serif font-semibold text-clavo-dark line-clamp-2 min-h-[2.4em] leading-snug">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-[10px] sm:text-[11px]">
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-clavo-cream text-clavo-dark font-semibold border border-clavo-border/70">
            <Star className="w-2.5 h-2.5 fill-clavo-gold text-clavo-gold" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
          <span className="text-clavo-dark/50">({product.reviewsCount || 0})</span>
        </div>

        <div className="mt-1.5 text-sm sm:text-base font-extrabold text-clavo-burgundy">
          {formatMoney(basePrice, currency)}
        </div>

        {product.tags?.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.tags.map((tag, i) => (
              <span
                key={`${tag}-${i}`}
                className="px-1.5 py-0.5 rounded bg-clavo-cream text-clavo-dark/70 text-[9px] sm:text-[10px] font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {catalogSettings?.showDeliveryBadge && (
          <div className="mt-auto pt-2.5">
            <div className="inline-flex flex-col sm:flex-row sm:items-center rounded-sm overflow-hidden text-[9px] sm:text-[10px] font-semibold border border-clavo-border">
              <span className="inline-flex items-center gap-1 bg-clavo-olive text-clavo-cream px-2 py-0.5 whitespace-nowrap">
                <Truck className="w-2.5 h-2.5 text-clavo-cream/90 shrink-0" />
                {catalogSettings.deliveryPrimaryText || 'Express'}
              </span>
              {catalogSettings.deliverySecondaryText && (
                <span className="bg-clavo-cream text-clavo-dark px-2 py-0.5 whitespace-nowrap">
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
