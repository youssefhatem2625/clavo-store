import React, { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react';
import BottleSVG from '../../components/BottleSVG.jsx';
import ImageUploadField from './ImageUploadField.jsx';
import { BADGE_TONE_CLASSES, formatMoney } from '../../utils/safe.js';

const EMPTY_PRODUCT = {
  _id: null,
  slug: '',
  name: '',
  description: '',
  badge: '',
  badgeTone: 'burgundy',
  category: 'Singles',
  gender: 'All',
  rating: 4.9,
  reviewsCount: 0,
  sizes: [{ label: '50 ml', price: 500 }],
  tagsText: '',
  variant: 'noir',
  imageUrl: '',
  imageMediaId: null,
  previewUrl: '',
  active: true,
  inStock: true,
  featured: false,
  sortOrder: 0,
};

export default function ProductsTab({ products, categories, brandName, currency, api, onRefresh, onToast }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const catOptions = (categories || [])
    .map((c) => c.id)
    .filter((id) => !['All', 'Men', 'Women'].includes(id));

  function openNew() {
    setEditing({
      ...EMPTY_PRODUCT,
      category: catOptions[0] || 'Singles',
      sizes: [{ label: '50 ml', price: 500 }],
    });
  }

  function openEdit(p) {
    setEditing({
      ...p,
      tagsText: (p.tags || []).join(', '),
      previewUrl: p.imagePreview || '',
      sizes: p.sizes?.length ? p.sizes.map((s) => ({ ...s })) : [{ label: '50 ml', price: 500 }],
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!editing.name.trim()) return onToast('Product name is required.', 'error');
    const cleanSizes = editing.sizes
      .map((s) => ({ label: s.label.trim(), price: Number(s.price) || 0 }))
      .filter((s) => s.label);
    if (!cleanSizes.length) return onToast('Add at least one size option.', 'error');

    const payload = {
      slug: editing.slug.trim() || undefined,
      name: editing.name.trim(),
      description: editing.description.trim(),
      badge: editing.badge.trim(),
      badgeTone: editing.badgeTone,
      category: editing.category.trim(),
      gender: editing.gender,
      rating: Number(editing.rating) || 0,
      reviewsCount: Math.max(0, Math.round(Number(editing.reviewsCount) || 0)),
      sizes: cleanSizes,
      tags: editing.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8),
      variant: editing.variant,
      imageUrl: editing.imageUrl || '',
      imageMediaId: editing.imageMediaId || null,
      active: Boolean(editing.active),
      inStock: Boolean(editing.inStock),
      featured: Boolean(editing.featured),
      sortOrder: Number(editing.sortOrder) || 0,
    };

    setSaving(true);
    try {
      if (editing._id) {
        await api.updateProduct(editing._id, payload);
        onToast('Product updated!');
      } else {
        await api.createProduct(payload);
        onToast('Product created!');
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Could not save product.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p) {
    if (!window.confirm(`Delete "${p.name}" permanently?`)) return;
    try {
      await api.deleteProduct(p._id);
      onToast('Product deleted.');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Could not delete.', 'error');
    }
  }

  async function handleMove(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= products.length) return;
    const ids = products.map((p) => p._id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    try {
      await api.reorderProducts(ids);
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Reorder failed.', 'error');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-clavo-dark">Products ({products.length})</h2>
          <p className="text-xs text-stone-500">Create, edit, reorder, upload photos, or toggle availability.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {products.map((p, idx) => (
          <div
            key={p._id}
            className={`bg-white rounded-2xl border p-3.5 shadow-sm flex gap-3.5 ${
              p.active ? 'border-stone-200' : 'border-dashed border-stone-300 opacity-70'
            }`}
          >
            <div className="w-20 h-20 rounded-xl bg-clavo-sand overflow-hidden flex items-center justify-center shrink-0">
              {p.imagePreview ? (
                <img src={p.imagePreview} alt={p.name} className="w-full h-full object-cover" />
              ) : (
                <BottleSVG variant={p.variant} brandName={brandName} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-clavo-dark truncate">{p.name}</h3>
                  <div className="text-[11px] text-stone-500">
                    {p.category} • {p.gender} •{' '}
                    <span className="font-bold text-clavo-burgundy">
                      {formatMoney(p.sizes?.[0]?.price, currency)}
                    </span>
                  </div>
                </div>
                {p.badge && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                      BADGE_TONE_CLASSES[p.badgeTone] || BADGE_TONE_CLASSES.dark
                    }`}
                  >
                    {p.badge}
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px]">
                <span
                  className={`px-2 py-0.5 rounded-full font-bold ${
                    p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {p.active ? 'Visible' : 'Hidden'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold ${
                    p.inStock ? 'bg-sky-50 text-sky-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {p.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-medium">
                  {p.sizes?.length || 0} size(s)
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-clavo-dark"
                >
                  <Pencil className="w-3 h-3" /> Edit
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label="Move up"
                  className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === products.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label="Move down"
                  className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  aria-label="Delete product"
                  className="ml-auto p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-bold text-base text-clavo-dark">
                {editing._id ? 'Edit Product' : 'New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ImageUploadField
              label="Product Photo"
              imageUrl={editing.imageUrl}
              imageMediaId={editing.imageMediaId}
              previewUrl={editing.previewUrl}
              fallbackVariant={editing.variant}
              brandName={brandName}
              purpose="product"
              api={api}
              onToast={onToast}
              onChange={(patch) => setEditing((prev) => ({ ...prev, ...patch }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">Name *</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Category *</label>
                <input
                  required
                  list="clavo-cat-options"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
                <datalist id="clavo-cat-options">
                  {catOptions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Gender</label>
                <select
                  value={editing.gender}
                  onChange={(e) => setEditing({ ...editing, gender: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  <option value="All">All (Unisex)</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Badge Text</label>
                <input
                  value={editing.badge}
                  onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  placeholder="Best Seller, Save 150 EGP..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Badge Color</label>
                <select
                  value={editing.badgeTone}
                  onChange={(e) => setEditing({ ...editing, badgeTone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  {Object.keys(BADGE_TONE_CLASSES).map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Fallback Bottle Art</label>
                <select
                  value={editing.variant}
                  onChange={(e) => setEditing({ ...editing, variant: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  <option value="noir">Noir Bottle</option>
                  <option value="burgundy">Burgundy Bottle</option>
                  <option value="duo">Duo Bottles</option>
                  <option value="bridal">Bridal Gift Box</option>
                  <option value="gym">Gym Splash Single</option>
                  <option value="gym-duo">Gym Splash Duo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Slug (optional URL key)</label>
                <input
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="auto-generated"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Rating (0–5)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={editing.rating}
                  onChange={(e) => setEditing({ ...editing, rating: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Reviews Count</label>
                <input
                  type="number"
                  min="0"
                  value={editing.reviewsCount}
                  onChange={(e) => setEditing({ ...editing, reviewsCount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  value={editing.tagsText}
                  onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                  placeholder="50 ml | 100 ml, Long-Lasting"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
            </div>

            {/* Sizes */}
            <div className="space-y-2 border-t border-stone-100 pt-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-700">Sizes & Prices *</label>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      sizes: [...editing.sizes, { label: '', price: 0 }],
                    })
                  }
                  className="text-xs font-bold text-clavo-burgundy hover:underline"
                >
                  + Add Size
                </button>
              </div>
              {editing.sizes.map((s, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    required
                    placeholder="e.g. 50 ml"
                    value={s.label}
                    onChange={(e) => {
                      const next = [...editing.sizes];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setEditing({ ...editing, sizes: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="Price"
                    value={s.price}
                    onChange={(e) => {
                      const next = [...editing.sizes];
                      next[idx] = { ...next[idx], price: e.target.value };
                      setEditing({ ...editing, sizes: next });
                    }}
                    className="w-28 px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                  {editing.sizes.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sizes: editing.sizes.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-stone-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                Visible on storefront
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.inStock}
                  onChange={(e) => setEditing({ ...editing, inStock: e.target.checked })}
                />
                In stock
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Featured
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-full border border-stone-300 text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
