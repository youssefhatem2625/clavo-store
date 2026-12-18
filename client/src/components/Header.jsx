import React, { useEffect, useState } from 'react';
import { Search, ShoppingBag, Heart, X, Menu, Sparkles, MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../utils/safe.js';

function SparkleMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 text-clavo-gold mx-auto mb-0.5"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 1.2l2 7.3 7.3 2-7.3 2-2 7.3-2-7.3-7.3-2 7.3-2L12 1.2z" />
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
  const [searchOpen, setSearchOpen] = useState(false);
  const brand = settings.brand || {};
  const announcement = settings.announcement || {};
  const categories = settings.catalog?.categories || [];
  const whatsappUrl = buildWhatsAppLink(
    settings.checkout?.whatsappNumber,
    `Hello ${brand.name || 'CLAVO'}, I would like to inquire about your collection.`
  );

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, searchOpen]);

  return (
    <>
      {announcement.enabled && announcement.text && (
        <div
          className="text-center text-[10px] sm:text-[11px] font-medium py-2 px-3 tracking-[0.16em] uppercase leading-snug"
          style={{
            backgroundColor: announcement.bgColor || '#4B0F18',
            color: announcement.textColor || '#F2E5D5',
          }}
        >
          {announcement.text}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-clavo-cream/95 backdrop-blur-md border-b border-clavo-border/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3">
          <div className="grid grid-cols-3 items-center gap-2">
            {/* Left: Minimal Hamburger (mobile) / Subtle editorial links (desktop) */}
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="w-9 h-9 -ml-2 text-clavo-dark hover:text-clavo-burgundy flex items-center justify-center transition md:hidden"
              >
                <Menu className="w-5 h-5 stroke-[1.5]" />
              </button>

              <nav className="hidden md:flex items-center gap-6 text-[11px] tracking-[0.2em] uppercase font-medium text-clavo-dark/85">
                <a
                  href="#catalog"
                  className="hover:text-clavo-burgundy transition"
                >
                  Collection
                </a>
                <a
                  href="#same-scent"
                  className="hover:text-clavo-burgundy transition"
                >
                  Compare
                </a>
                <button
                  type="button"
                  onClick={onToggleWishlistOnly}
                  aria-pressed={showWishlistOnly}
                  className={`inline-flex items-center gap-1.5 uppercase tracking-[0.2em] transition ${
                    showWishlistOnly ? 'text-clavo-burgundy font-semibold' : 'hover:text-clavo-burgundy'
                  }`}
                >
                  <span>Saved</span>
                  {wishlistCount > 0 && (
                    <span className="min-w-[16px] h-4 px-1 rounded-full bg-clavo-burgundy text-[#F2E5D5] text-[9px] font-bold inline-flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </button>
              </nav>
            </div>

            {/* Center: Iconic CLAVO Masthead (mirrors reference exactly) */}
            <a
              href="#top"
              className="flex flex-col items-center justify-center text-center min-w-0"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {brand.logo ? (
                <div className="w-8 h-8 rounded-full overflow-hidden border border-clavo-gold/60 mb-1 shrink-0">
                  <img
                    src={brand.logo}
                    alt={`${brand.name || 'CLAVO'} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <SparkleMark />
              )}
              <span className="font-serif font-medium text-[26px] sm:text-3xl tracking-[0.16em] text-clavo-burgundy leading-none">
                {brand.name || 'CLAVO'}
              </span>
              <span className="mt-1 text-[8.5px] sm:text-[9px] tracking-[0.36em] text-clavo-dark/80 font-medium uppercase pb-0.5 border-b border-clavo-gold/50">
                {brand.subtitle || 'PERFUMES'}
              </span>
            </a>

            {/* Right: Minimal Search toggle + Bag outline icon */}
            <div className="flex items-center justify-end gap-1 sm:gap-3">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Toggle search"
                aria-expanded={searchOpen}
                className="w-9 h-9 text-clavo-dark hover:text-clavo-burgundy flex items-center justify-center transition"
              >
                {searchOpen ? (
                  <X className="w-[18px] h-[18px] stroke-[1.5]" />
                ) : (
                  <Search className="w-[18px] h-[18px] stroke-[1.5]" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenBag}
                aria-label={`Open shopping bag with ${bagCount} items`}
                className="relative w-9 h-9 -mr-1 text-clavo-dark hover:text-clavo-burgundy flex items-center justify-center transition"
              >
                <ShoppingBag className="w-[20px] h-[20px] stroke-[1.5]" />
                {bagCount > 0 && (
                  <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 rounded-full bg-clavo-burgundy text-[#F2E5D5] text-[9px] font-bold flex items-center justify-center">
                    {bagCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Expandable minimal underline search bar */}
          {searchOpen && (
            <div className="mt-3 pt-2.5 border-t border-clavo-border/70 max-w-md mx-auto">
              <div className="relative">
                <Search className="w-4 h-4 text-clavo-dark/45 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    if (e.target.value.trim()) {
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  placeholder={settings.header?.searchPlaceholder || 'Search perfumes, duo, bridal...'}
                  aria-label="Search perfumes"
                  className="w-full pl-8 pr-8 py-2 bg-transparent border-b border-clavo-dark/40 text-xs sm:text-sm text-clavo-dark placeholder:text-clavo-dark/45 focus:outline-none focus:border-clavo-burgundy transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 text-clavo-dark/55 hover:text-clavo-burgundy flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Slide-Over Menu */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Store navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs md:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] h-full bg-clavo-cream border-r border-clavo-border p-6 flex flex-col gap-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-clavo-border">
              <div>
                <div className="font-serif font-medium text-xl tracking-[0.16em] text-clavo-burgundy">
                  {brand.name || 'CLAVO'}
                </div>
                <div className="text-[9px] uppercase tracking-[0.3em] text-clavo-dark/65">
                  {brand.subtitle || 'PERFUMES'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 flex items-center justify-center text-clavo-dark hover:text-clavo-burgundy"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-clavo-dark/50 px-1 mb-2">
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
                  className={`w-full text-left px-2 py-2.5 text-xs uppercase tracking-[0.16em] border-b border-clavo-border/50 transition ${
                    !showWishlistOnly && activeCategory === cat.id
                      ? 'text-clavo-burgundy font-bold'
                      : 'text-clavo-dark/85 hover:text-clavo-burgundy'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-2 mt-auto border-t border-clavo-border">
              <button
                type="button"
                onClick={() => {
                  onToggleWishlistOnly();
                  setMenuOpen(false);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full flex items-center gap-2.5 py-2 text-xs uppercase tracking-[0.16em] font-medium text-clavo-dark"
              >
                <Heart className={`w-4 h-4 ${showWishlistOnly ? 'fill-clavo-burgundy text-clavo-burgundy' : ''}`} />
                <span>Saved ({wishlistCount})</span>
              </button>
              <a
                href="#same-scent"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 py-2 text-xs uppercase tracking-[0.16em] font-medium text-clavo-dark"
              >
                <Sparkles className="w-4 h-4 text-clavo-gold" />
                <span>Same Scent</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 bg-clavo-olive text-[#F2E5D5] text-[11px] uppercase tracking-[0.18em] font-semibold"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Order</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
