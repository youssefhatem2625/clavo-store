import React from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { BADGE_TONE_CLASSES, formatMoney, getStudioImage } from '../utils/safe.js';

export default function ProductCard({
  product,
  currency,
  isSaved,
  onToggleSave,
  onOpen,
  onQuickAdd,
}) {
  const basePrice = product.sizes?.[0]?.price ?? 0;
  const badgeClass = BADGE_TONE_CLASSES[product.badgeTone] || BADGE_TONE_CLASSES.burgundy;
  const imageSrc = product.image || getStudioImage(product.slug, product.variant);

  return (
    <article className="bg-clavo-surface border border-clavo-border/75 overflow-hidden hover:border-clavo-gold transition flex flex-col group min-w-0">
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
        className="relative bg-clavo-sand aspect-square overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-clavo-burgundy"
      >
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-500"
        />

        {product.badge && (
          <span
            className={`absolute top-2 left-2 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] max-w-[70%] truncate ${badgeClass}`}
          >
            {product.badge}
          </span>
        )}

        {!product.inStock && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-clavo-dark/80 text-[#F2E5D5] text-[10px] font-semibold uppercase tracking-[0.22em] py-1.5 text-center">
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
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-clavo-cream/85 text-clavo-dark/75 flex items-center justify-center hover:bg-clavo-cream transition"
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
          className="absolute bottom-2 right-2 w-8 h-8 sm:w-9 sm:h-9 bg-clavo-olive text-[#F2E5D5] flex items-center justify-center hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div
        className="p-3 sm:p-4 flex flex-col flex-1 cursor-pointer text-center min-w-0 bg-clavo-surface"
        onClick={() => onOpen(product)}
      >
        <h3 className="text-[11px] sm:text-xs font-serif font-medium uppercase tracking-[0.12em] text-clavo-dark line-clamp-2 min-h-[2.6em] leading-snug">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center justify-center gap-1 text-[10px] text-clavo-dark/65">
          <Star className="w-2.5 h-2.5 fill-clavo-gold text-clavo-gold" />
          <span className="font-semibold text-clavo-dark/80">{Number(product.rating || 0).toFixed(1)}</span>
          <span>({product.reviewsCount || 0})</span>
        </div>

        <div className="mt-auto pt-2 text-xs sm:text-sm font-bold tracking-wide text-clavo-burgundy">
          {formatMoney(basePrice, currency)}
        </div>
      </div>
    </article>
  );
}
