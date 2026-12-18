import React from 'react';
import { Search, ShoppingBag, Heart, X } from 'lucide-react';

export default function Header({
  settings,
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
  bagCount,
  wishlistCount,
  showWishlistOnly,
  onToggleWishlistOnly,
  onOpenBag,
}) {
  const brand = settings.brand || {};
  const announcement = settings.announcement || {};
  const categories = settings.catalog?.categories || [];

  return (
    <>
      {announcement.enabled && announcement.text && (
        <div
          className="text-center text-[11px] font-medium py-1.5 px-3 tracking-wide"
          style={{
            backgroundColor: announcement.bgColor || '#141414',
            color: announcement.textColor || '#FAF6F0',
          }}
        >
          {announcement.text}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200/80 shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5">
          <div className="flex items-center justify-between gap-3">
            {/* Brand Logo */}
            <a
              href="#top"
              className="flex items-center gap-2.5 min-w-0 group"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <div className="w-10 h-10 rounded-full bg-clavo-burgundy text-white flex items-center justify-center overflow-hidden border border-clavo-gold/50 shadow-sm shrink-0">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={`${brand.name || 'CLAVO'} logo`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-lg font-bold tracking-wider">
                    {brand.monogram || 'C'}
                  </span>
                )}
              </div>
              <div className="leading-tight truncate">
                <div className="font-serif font-bold text-lg tracking-[0.14em] text-clavo-dark">
                  {brand.name || 'CLAVO'}
                </div>
                {brand.subtitle && (
                  <div className="text-[9px] tracking-[0.26em] text-clavo-burgundy font-semibold uppercase">
                    {brand.subtitle}
                  </div>
                )}
              </div>
            </a>

            {/* Right Actions — clean public storefront only */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleWishlistOnly}
                aria-label="Filter saved fragrances"
                aria-pressed={showWishlistOnly}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  showWishlistOnly
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : 'bg-white border-stone-200 text-stone-700 hover:border-clavo-dark'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${showWishlistOnly ? 'fill-rose-600 text-rose-600' : ''}`}
                />
                <span className="hidden sm:inline">Saved</span>
                {wishlistCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold inline-flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenBag}
                aria-label={`Open shopping bag with ${bagCount} items`}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-clavo-dark text-white text-xs font-semibold hover:opacity-90 transition shadow-sm"
              >
                <ShoppingBag className="w-4 h-4 text-clavo-gold" />
                <span className="hidden sm:inline">Bag</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-clavo-gold text-clavo-dark font-bold text-[11px]">
                  {bagCount}
                </span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-2.5 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={settings.header?.searchPlaceholder || 'Search perfumes...'}
              aria-label="Search perfumes"
              className="w-full pl-10 pr-9 py-2 rounded-full border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-stone-400 hover:bg-stone-200 hover:text-stone-700 flex items-center justify-center transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Pills */}
          {categories.length > 0 && (
            <nav
              aria-label="Product categories"
              className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              {categories.map((cat) => {
                const active = !showWishlistOnly && activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                      active
                        ? 'bg-clavo-dark text-white shadow-sm'
                        : 'bg-white border border-stone-200 text-stone-700 hover:border-clavo-dark'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
