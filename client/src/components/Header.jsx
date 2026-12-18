import React, { useEffect, useState } from 'react';
import { Search, ShoppingBag, Heart, X, Menu, Sparkles, MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../utils/safe.js';

function SparkleMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 text-clavo-gold mx-auto"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 1.5l1.9 7.1 7.1 1.9-7.1 1.9L12 19.5l-1.9-7.1-7.1-1.9 7.1-1.9L12 1.5z" />
    </svg>
  );
}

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
  const [menuOpen, setMenuOpen] = useState(false);
  const brand = settings.brand || {};
  const announcement = settings.announcement || {};
  const categories = settings.catalog?.categories || [];
  const whatsappUrl = buildWhatsAppLink(
    settings.checkout?.whatsappNumber,
    `Hello ${brand.name || 'CLAVO'}, I would like to inquire about your collection.`
  );

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      {announcement.enabled && announcement.text && (
        <div
          className="text-center text-[10px] sm:text-[11px] font-medium py-2 px-3 tracking-[0.14em] uppercase leading-snug"
          style={{
            backgroundColor: announcement.bgColor || '#4F1219',
            color: announcement.textColor || '#F5ECE0',
          }}
        >
          {announcement.text}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-clavo-cream/95 backdrop-blur-md border-b border-clavo-border/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
          {/* Top Brand Bar: centered luxury wordmark like editorial reference */}
          <div className="grid grid-cols-3 items-center gap-2">
            {/* Left: Menu (mobile) / Saved (desktop) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="w-9 h-9 rounded-full hover:bg-clavo-sand/70 text-clavo-dark flex items-center justify-center transition md:hidden"
              >
                <Menu className="w-5 h-5 stroke-[1.6]" />
              </button>

              <button
                type="button"
                onClick={onToggleWishlistOnly}
                aria-label="Filter saved fragrances"
                aria-pressed={showWishlistOnly}
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  showWishlistOnly
                    ? 'bg-clavo-burgundy border-clavo-burgundy text-clavo-cream'
                    : 'bg-clavo-ivory border-clavo-border text-clavo-dark hover:border-clavo-dark'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${showWishlistOnly ? 'fill-clavo-cream' : ''}`}
                />
                <span>Saved</span>
                {wishlistCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-clavo-gold text-white text-[10px] font-bold inline-flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
            </div>

            {/* Center: Editorial Brand Mark */}
            <a
              href="#top"
              className="flex flex-col items-center justify-center text-center min-w-0 group"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {brand.logo ? (
                <div className="w-8 h-8 rounded-full overflow-hidden border border-clavo-gold/60 mb-0.5 shrink-0">
                  <img
                    src={brand.logo}
                    alt={`${brand.name || 'CLAVO'} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <SparkleMark />
              )}
              <span className="font-serif font-semibold text-xl sm:text-2xl tracking-[0.18em] text-clavo-burgundy leading-none">
                {brand.name || 'CLAVO'}
              </span>
              {brand.subtitle && (
                <span className="mt-1 text-[8px] sm:text-[9px] tracking-[0.3em] text-clavo-dark/75 font-medium uppercase">
                  {brand.subtitle}
                </span>
              )}
            </a>

            {/* Right: Saved icon (mobile) + Bag */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onToggleWishlistOnly}
                aria-label="Filter saved fragrances"
                aria-pressed={showWishlistOnly}
                className={`relative md:hidden w-9 h-9 rounded-full flex items-center justify-center transition ${
                  showWishlistOnly
                    ? 'bg-clavo-burgundy text-clavo-cream'
                    : 'text-clavo-dark hover:bg-clavo-sand/70'
                }`}
              >
                <Heart
                  className={`w-[18px] h-[18px] stroke-[1.6] ${showWishlistOnly ? 'fill-clavo-cream' : ''}`}
                />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-clavo-gold text-white text-[9px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenBag}
                aria-label={`Open shopping bag with ${bagCount} items`}
                className="relative inline-flex items-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-full md:bg-clavo-olive md:text-clavo-cream text-clavo-dark text-xs font-semibold hover:opacity-90 transition md:shadow-sm"
              >
                <ShoppingBag className="w-[19px] h-[19px] sm:w-4 sm:h-4 stroke-[1.7]" />
                <span className="hidden md:inline tracking-wide">Bag</span>
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-clavo-burgundy md:bg-clavo-gold text-clavo-cream md:text-white font-bold text-[10px]">
                  {bagCount}
                </span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-3 relative max-w-2xl mx-auto">
            <Search className="w-4 h-4 text-clavo-dark/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={settings.header?.searchPlaceholder || 'Search perfumes...'}
              aria-label="Search perfumes"
              className="w-full pl-10 pr-9 py-2 rounded-full border border-clavo-border bg-clavo-ivory text-xs sm:text-sm text-clavo-dark placeholder:text-clavo-dark/45 focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/25 focus:border-clavo-burgundy/50 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-clavo-dark/50 hover:bg-clavo-sand hover:text-clavo-dark flex items-center justify-center transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Pills */}
          {categories.length > 0 && (
            <nav
              aria-label="Product categories"
              className="mt-2.5 flex items-center md:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              {categories.map((cat) => {
                const active = !showWishlistOnly && activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`shrink-0 px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-wide transition ${
                      active
                        ? 'bg-clavo-dark text-clavo-cream shadow-sm'
                        : 'bg-clavo-ivory border border-clavo-border text-clavo-dark/85 hover:border-clavo-burgundy/50'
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

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Store navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/45 backdrop-blur-sm md:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] h-full bg-clavo-ivory border-r border-clavo-border p-5 flex flex-col gap-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-clavo-border">
              <div>
                <div className="font-serif font-semibold text-lg tracking-[0.16em] text-clavo-burgundy">
                  {brand.name || 'CLAVO'}
                </div>
                <div className="text-[9px] uppercase tracking-[0.24em] text-clavo-dark/65">
                  {brand.subtitle || 'Perfumes'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-full bg-clavo-sand/80 flex items-center justify-center text-clavo-dark"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-clavo-dark/50 px-2">
                Collections
              </div>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    setMenuOpen(false);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    !showWishlistOnly && activeCategory === cat.id
                      ? 'bg-clavo-burgundy text-clavo-cream'
                      : 'text-clavo-dark hover:bg-clavo-sand/60'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 pt-3 border-t border-clavo-border">
              <a
                href="#same-scent"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-clavo-dark hover:bg-clavo-sand/60"
              >
                <Sparkles className="w-3.5 h-3.5 text-clavo-gold" />
                {settings.comparison?.title || 'Same Scent, Less Budget'}
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-clavo-olive hover:bg-clavo-sand/60"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Support
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
