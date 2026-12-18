import React, { useEffect, useMemo, useState } from 'react';
import { publicApi } from '../api/client.js';
import { applyThemeVars } from '../utils/safe.js';
import { loadBag, loadWishlist, saveBag, saveWishlist } from '../utils/storage.js';
import Header from '../components/Header.jsx';
import HeroBanner from '../components/HeroBanner.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductModal from '../components/ProductModal.jsx';
import ComparisonSection from '../components/ComparisonSection.jsx';
import BagDrawer from '../components/BagDrawer.jsx';
import Footer from '../components/Footer.jsx';

const SPOTLIGHT_EDITIONS = [
  { id: 'olive', title: 'THE OLIVE EDITION', image: '/images/olive-edition.jpg', category: 'Singles' },
  { id: 'duo', title: 'SIGNATURE DUO SET', image: '/images/prod-duo.jpg', category: 'Duo Deals' },
  { id: 'bridal', title: 'BRIDAL ROYAL BOX', image: '/images/prod-bridal.jpg', category: 'Bridal Offer' },
];

export default function StorefrontPage({ onToast }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState(null);
  const [products, setProducts] = useState([]);
  const [comparisons, setComparisons] = useState({ men: [], women: [] });

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const [bag, setBag] = useState(() => loadBag());
  const [wishlist, setWishlist] = useState(() => loadWishlist());

  const [modalProduct, setModalProduct] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);

  async function fetchStorefront() {
    setLoading(true);
    setError('');
    try {
      const data = await publicApi.getStorefront();
      setSettings(data.settings);
      setProducts(data.products || []);
      setComparisons(data.comparisons || { men: [], women: [] });

      applyThemeVars(data.settings?.theme);
      if (data.settings?.brand?.pageTitle) {
        document.title = data.settings.brand.pageTitle;
      }
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && data.settings?.brand?.metaDescription) {
        metaDesc.setAttribute('content', data.settings.brand.metaDescription);
      }
    } catch (err) {
      setError(err.message || 'Failed to load store.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStorefront();
  }, []);

  useEffect(() => {
    saveBag(bag);
  }, [bag]);

  useEffect(() => {
    saveWishlist(wishlist);
  }, [wishlist]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (showWishlistOnly && !wishlist.includes(p.slug)) return false;
      const matchCat =
        showWishlistOnly ||
        activeCategory === 'All' ||
        p.category === activeCategory ||
        p.gender === activeCategory ||
        (p.gender === 'All' && (activeCategory === 'Men' || activeCategory === 'Women'));
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.tags || []).join(' ').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, activeCategory, searchQuery, showWishlistOnly, wishlist]);

  function handleToggleSave(slug) {
    setWishlist((prev) => {
      const exists = prev.includes(slug);
      onToast(exists ? 'Removed from saved.' : 'Saved to your favorites!', 'info');
      return exists ? prev.filter((s) => s !== slug) : [...prev, slug];
    });
  }

  function addToBag(product, sizeObj, editionObj, note = '') {
    const editionLabel =
      editionObj?.label ||
      settings?.checkout?.editions?.[0]?.label ||
      'Standard Signature Bottle';
    const extraPrice = Number(editionObj?.extraPrice || 0);
    const unitPrice = Number(sizeObj.price) + extraPrice;

    setBag((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.slug === product.slug &&
          i.size === sizeObj.label &&
          i.edition === editionLabel &&
          i.note === note
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + 1) };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          size: sizeObj.label,
          edition: editionLabel,
          note,
          unitPrice,
          qty: 1,
        },
      ];
    });
    onToast('Added to bag!');
  }

  function handleQuickAdd(product) {
    if (!product?.sizes?.length) return;
    addToBag(product, product.sizes[0], settings?.checkout?.editions?.[0], '');
  }

  function handleOrderComparison(linkedProduct, comparisonItem) {
    const firstSize = linkedProduct.sizes?.[0];
    if (!firstSize) return;
    addToBag(
      linkedProduct,
      firstSize,
      settings?.checkout?.editions?.[0],
      `Inspired by ${comparisonItem.name}`
    );
    setBagOpen(true);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-clavo-burgundy text-clavo-gold font-serif font-medium text-xl flex items-center justify-center animate-pulse">
            C
          </div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-clavo-dark/60 font-medium">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-6">
        <div className="max-w-sm bg-clavo-surface border border-clavo-border p-7 text-center space-y-3">
          <h1 className="font-serif font-medium uppercase tracking-[0.14em] text-lg text-clavo-dark">
            Unable to load store
          </h1>
          <p className="text-xs text-clavo-dark/65">{error || 'Please try again in a moment.'}</p>
          <button
            type="button"
            onClick={fetchStorefront}
            className="px-6 py-2.5 bg-clavo-olive text-[#F2E5D5] text-xs uppercase tracking-[0.18em] font-medium hover:opacity-90 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const currency = settings.checkout?.currency || 'EGP';
  const categories = settings.catalog?.categories || [];
  const bagCount = bag.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-clavo-cream">
      <Header
        settings={settings}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setShowWishlistOnly(false);
          setActiveCategory(cat);
        }}
        bagCount={bagCount}
        wishlistCount={wishlist.length}
        showWishlistOnly={showWishlistOnly}
        onToggleWishlistOnly={() => setShowWishlistOnly((v) => !v)}
        onOpenBag={() => setBagOpen(true)}
      />

      {/* Full-bleed editorial Hero matching reference screenshot */}
      <HeroBanner settings={settings} products={products} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 space-y-14 pb-10">
        {/* THE COLLECTION — Editorial Spotlight matching reference */}
        <section aria-labelledby="spotlight-heading">
          <h2
            id="spotlight-heading"
            className="text-center font-serif text-xl sm:text-2xl lg:text-[26px] font-medium uppercase tracking-[0.22em] text-clavo-dark mb-6 sm:mb-8"
          >
            THE COLLECTION
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-5">
            {SPOTLIGHT_EDITIONS.map((ed) => (
              <button
                key={ed.id}
                type="button"
                onClick={() => {
                  setShowWishlistOnly(false);
                  setActiveCategory(ed.category);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group text-center focus:outline-none"
              >
                <div className="bg-clavo-sand aspect-square overflow-hidden border border-clavo-border/70">
                  <img
                    src={ed.image}
                    alt={ed.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-500"
                  />
                </div>
                <div className="mt-3 text-xs sm:text-[13px] font-serif uppercase tracking-[0.2em] text-clavo-dark group-hover:text-clavo-burgundy transition">
                  {ed.title}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Full Catalog Grid with clean editorial underline category tabs */}
        <section id="catalog" className="pt-8 border-t border-clavo-border/80">
          <div className="text-center mb-6">
            <h2 className="font-serif text-lg sm:text-2xl font-medium uppercase tracking-[0.18em] text-clavo-dark">
              {showWishlistOnly ? 'Your Saved Fragrances' : settings.catalog?.title || 'Signature Fragrances'}
            </h2>
            {!showWishlistOnly && (
              <div className="mt-4 flex items-center justify-start sm:justify-center gap-5 overflow-x-auto no-scrollbar border-b border-clavo-border px-1">
                {categories.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`shrink-0 pb-2.5 text-[11px] uppercase tracking-[0.18em] font-medium border-b-2 transition -mb-px ${
                        active
                          ? 'border-clavo-burgundy text-clavo-burgundy font-semibold'
                          : 'border-transparent text-clavo-dark/60 hover:text-clavo-dark'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-clavo-dark/55 uppercase tracking-[0.14em] mb-4">
            <span>
              {showWishlistOnly ? 'Saved Selection' : activeCategory}
              {searchQuery ? ` • “${searchQuery}”` : ''}
            </span>
            <span>
              {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-clavo-surface border border-clavo-border p-10 text-center space-y-4">
              <p className="text-sm font-serif text-clavo-dark">
                {showWishlistOnly
                  ? 'You have no saved fragrances yet.'
                  : settings.catalog?.emptyMessage || 'No products found.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                  setShowWishlistOnly(false);
                }}
                className="px-6 py-2.5 bg-clavo-olive text-[#F2E5D5] text-xs uppercase tracking-[0.18em] font-medium hover:opacity-90 transition"
              >
                Show All Fragrances
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  isSaved={wishlist.includes(product.slug)}
                  onToggleSave={handleToggleSave}
                  onOpen={setModalProduct}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </section>

        {/* Comparisons */}
        <ComparisonSection
          settings={settings}
          comparisons={comparisons}
          products={products}
          onOrderComparison={handleOrderComparison}
        />
      </main>

      <Footer settings={settings} />

      <ProductModal
        product={modalProduct}
        currency={currency}
        editions={settings.checkout?.editions}
        onClose={() => setModalProduct(null)}
        onAdd={addToBag}
      />

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        bag={bag}
        products={products}
        settings={settings}
        onChangeQty={(idx, delta) =>
          setBag((prev) => {
            const next = [...prev];
            const target = next[idx];
            if (!target) return prev;
            const newQty = target.qty + delta;
            if (newQty <= 0) next.splice(idx, 1);
            else next[idx] = { ...target, qty: Math.min(99, newQty) };
            return next;
          })
        }
        onRemoveItem={(idx) => setBag((prev) => prev.filter((_, i) => i !== idx))}
        onClearBag={() => setBag([])}
        onToast={onToast}
      />
    </div>
  );
}
