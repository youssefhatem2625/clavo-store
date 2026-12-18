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
        p.gender === 'All' && (activeCategory === 'Men' || activeCategory === 'Women');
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

  function handleChangeQty(idx, delta) {
    setBag((prev) => {
      const next = [...prev];
      const target = next[idx];
      if (!target) return prev;
      const newQty = target.qty + delta;
      if (newQty <= 0) next.splice(idx, 1);
      else next[idx] = { ...target, qty: Math.min(99, newQty) };
      return next;
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-clavo-burgundy text-clavo-gold font-serif font-bold text-xl flex items-center justify-center animate-pulse">
            C
          </div>
          <p className="text-xs tracking-[0.2em] uppercase text-stone-500 font-semibold">
            Loading Store...
          </p>
        </div>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-6">
        <div className="max-w-sm bg-white rounded-3xl border border-stone-200 p-6 text-center shadow-sm space-y-3">
          <h1 className="font-serif font-bold text-lg text-clavo-dark">Unable to load store</h1>
          <p className="text-xs text-stone-500">{error || 'Please try again in a moment.'}</p>
          <button
            type="button"
            onClick={fetchStorefront}
            className="px-5 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const currency = settings.checkout?.currency || 'EGP';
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

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-8 sm:space-y-10 pb-10">
        <HeroBanner settings={settings} products={products} />

        {/* Product Catalog */}
        <section id="catalog">
          <div className="flex items-end justify-between gap-2 mb-4 px-0.5">
            <div>
              <h2 className="font-serif text-lg sm:text-2xl font-semibold text-clavo-dark tracking-wide uppercase">
                {showWishlistOnly ? 'Your Saved Fragrances' : settings.catalog?.title}
              </h2>
              {settings.catalog?.subtitle && !showWishlistOnly && (
                <p className="text-xs text-clavo-dark/60 mt-0.5">{settings.catalog.subtitle}</p>
              )}
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-clavo-dark/60 shrink-0">
              {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-clavo-ivory rounded-2xl border border-clavo-border p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-clavo-dark">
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
                className="px-5 py-2.5 rounded-sm bg-clavo-olive text-clavo-cream text-xs uppercase tracking-[0.14em] font-semibold hover:opacity-90 transition"
              >
                Show All Fragrances
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  brandName={settings.brand?.name}
                  currency={currency}
                  catalogSettings={settings.catalog}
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
        brandName={settings.brand?.name}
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
        onChangeQty={handleChangeQty}
        onRemoveItem={(idx) => setBag((prev) => prev.filter((_, i) => i !== idx))}
        onClearBag={() => setBag([])}
        onToast={onToast}
      />
    </div>
  );
}
