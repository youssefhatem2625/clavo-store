import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import BottleSVG from '../../components/BottleSVG.jsx';
import ImageUploadField from './ImageUploadField.jsx';
import { formatMoney } from '../../utils/safe.js';

export default function ComparisonsTab({
  comparisons,
  products,
  brandName,
  currency,
  api,
  onRefresh,
  onToast,
}) {
  const [groupFilter, setGroupFilter] = useState('men');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const visible = comparisons.filter((c) => c.group === groupFilter);

  function openNew() {
    setEditing({
      _id: null,
      key: '',
      group: groupFilter,
      name: '',
      clavoName: `${brandName} Inspired — `,
      origPrice: 8000,
      clavoPrice: 500,
      variant: groupFilter === 'men' ? 'noir' : 'burgundy',
      linkedProductSlug: products[0]?.slug || '',
      clavoImageUrl: '',
      clavoImageMediaId: null,
      clavoPreview: '',
      origImageUrl: '',
      origImageMediaId: null,
      origPreview: '',
      active: true,
      sortOrder: visible.length + 1,
    });
  }

  function openEdit(c) {
    setEditing({
      ...c,
      clavoPreview: c.clavoImagePreview || '',
      origPreview: c.origImagePreview || '',
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        key: editing.key || undefined,
        group: editing.group,
        name: editing.name.trim(),
        clavoName: editing.clavoName.trim(),
        origPrice: Number(editing.origPrice) || 0,
        clavoPrice: Number(editing.clavoPrice) || 0,
        variant: editing.variant,
        linkedProductSlug: editing.linkedProductSlug || '',
        clavoImageUrl: editing.clavoImageUrl || '',
        clavoImageMediaId: editing.clavoImageMediaId || null,
        origImageUrl: editing.origImageUrl || '',
        origImageMediaId: editing.origImageMediaId || null,
        active: Boolean(editing.active),
        sortOrder: Number(editing.sortOrder) || 0,
      };
      if (editing._id) {
        await api.updateComparison(editing._id, payload);
        onToast('Comparison updated!');
      } else {
        await api.createComparison(payload);
        onToast('Comparison added!');
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Could not save comparison.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c) {
    if (!window.confirm(`Delete "${c.name}" comparison?`)) return;
    try {
      await api.deleteComparison(c._id);
      onToast('Comparison deleted.');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Delete failed.', 'error');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-full bg-stone-200/70">
          {['men', 'women'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition ${
                groupFilter === g ? 'bg-clavo-dark text-white' : 'text-stone-700'
              }`}
            >
              {g} ({comparisons.filter((c) => c.group === g).length})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          <span>Add Comparison</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visible.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="aspect-square rounded-xl bg-clavo-sand overflow-hidden flex items-center justify-center">
                {c.clavoImagePreview ? (
                  <img src={c.clavoImagePreview} alt={c.clavoName} className="w-full h-full object-cover" />
                ) : (
                  <BottleSVG variant={c.variant} brandName={brandName} />
                )}
              </div>
              <div className="aspect-square rounded-xl bg-stone-100 overflow-hidden flex items-center justify-center text-xs text-stone-500 font-semibold p-2 text-center">
                {c.origImagePreview ? (
                  <img src={c.origImagePreview} alt={c.name} className="w-full h-full object-cover" />
                ) : (
                  c.name
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-clavo-dark">{c.clavoName}</div>
                <div className="text-clavo-burgundy font-extrabold">{formatMoney(c.clavoPrice, currency)}</div>
              </div>
              <div className="text-right">
                <div className="text-stone-500">{c.name}</div>
                <div className="text-stone-400 line-through font-semibold">{formatMoney(c.origPrice, currency)}</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 border-t border-stone-100">
              <button
                type="button"
                onClick={() => openEdit(c)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {c.active ? 'Visible' : 'Hidden'}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(c)}
                className="ml-auto p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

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
            className="bg-white w-full max-w-xl rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-bold text-base text-clavo-dark">
                {editing._id ? 'Edit Comparison' : 'New Comparison'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Tab Group</label>
                <select
                  value={editing.group}
                  onChange={(e) => setEditing({ ...editing, group: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Linked Product</label>
                <select
                  value={editing.linkedProductSlug || ''}
                  onChange={(e) => setEditing({ ...editing, linkedProductSlug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  <option value="">None</option>
                  {products.map((p) => (
                    <option key={p._id} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">{brandName} Inspired Name *</label>
                <input
                  required
                  value={editing.clavoName}
                  onChange={(e) => setEditing({ ...editing, clavoName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Original Retail Name *</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">{brandName} Price ({currency})</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={editing.clavoPrice}
                  onChange={(e) => setEditing({ ...editing, clavoPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Retail Price ({currency})</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={editing.origPrice}
                  onChange={(e) => setEditing({ ...editing, origPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
            </div>

            <ImageUploadField
              label={`${brandName} Bottle Photo`}
              imageUrl={editing.clavoImageUrl}
              imageMediaId={editing.clavoImageMediaId}
              previewUrl={editing.clavoPreview}
              fallbackVariant={editing.variant}
              brandName={brandName}
              purpose="comparison-clavo"
              api={api}
              onToast={onToast}
              onChange={(patch) =>
                setEditing((prev) => ({
                  ...prev,
                  clavoImageUrl: patch.imageUrl,
                  clavoImageMediaId: patch.imageMediaId,
                  clavoPreview: patch.previewUrl,
                }))
              }
            />

            <ImageUploadField
              label="Original Retail Bottle Photo"
              imageUrl={editing.origImageUrl}
              imageMediaId={editing.origImageMediaId}
              previewUrl={editing.origPreview}
              purpose="comparison-retail"
              api={api}
              onToast={onToast}
              onChange={(patch) =>
                setEditing((prev) => ({
                  ...prev,
                  origImageUrl: patch.imageUrl,
                  origImageMediaId: patch.imageMediaId,
                  origPreview: patch.previewUrl,
                }))
              }
            />

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              Visible on storefront
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-full border border-stone-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Comparison'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
