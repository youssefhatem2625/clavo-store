import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { formatMoney } from '../../utils/safe.js';

export default function PromosTab({ promos, currency, categories, api, onRefresh, onToast }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const scopes = ['all', ...(categories || []).map((c) => c.id).filter((id) => !['All', 'Men', 'Women'].includes(id))];

  function openNew() {
    setEditing({
      _id: null,
      code: '',
      description: '',
      discountType: 'percent',
      value: 10,
      scope: 'all',
      minSubtotal: 0,
      maxDiscount: 0,
      active: true,
      expiresAt: '',
    });
  }

  function openEdit(p) {
    setEditing({
      ...p,
      expiresAt: p.expiresAt ? new Date(p.expiresAt).toISOString().slice(0, 10) : '',
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: editing.code.trim().toUpperCase(),
        description: editing.description.trim(),
        discountType: editing.discountType,
        value: Number(editing.value) || 0,
        scope: editing.scope || 'all',
        minSubtotal: Number(editing.minSubtotal) || 0,
        maxDiscount: Number(editing.maxDiscount) || 0,
        active: Boolean(editing.active),
        expiresAt: editing.expiresAt ? `${editing.expiresAt}T23:59:59.000Z` : null,
      };
      if (editing._id) {
        await api.updatePromo(editing._id, payload);
        onToast('Promo updated!');
      } else {
        await api.createPromo(payload);
        onToast('Promo created!');
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Could not save promo.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p) {
    if (!window.confirm(`Delete promo code "${p.code}"?`)) return;
    try {
      await api.deletePromo(p._id);
      onToast('Promo deleted.');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Delete failed.', 'error');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-clavo-dark">Promo Codes ({promos.length})</h2>
          <p className="text-xs text-stone-500">Validated securely on the server — never leaked in public JS.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> New Promo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {promos.map((p) => (
          <div key={p._id} className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono font-extrabold text-sm text-clavo-burgundy">{p.code}</div>
                <div className="text-xs text-stone-500">{p.description || 'No description'}</div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {p.active ? 'Active' : 'Paused'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] text-stone-600">
              <span className="px-2 py-0.5 rounded bg-clavo-cream font-bold text-clavo-dark">
                {p.discountType === 'percent' ? `${p.value}% OFF` : `${formatMoney(p.value, currency)} OFF`}
              </span>
              <span className="px-2 py-0.5 rounded bg-stone-100">Scope: {p.scope}</span>
              <span className="px-2 py-0.5 rounded bg-stone-100">Used: {p.usageCount || 0}×</span>
              {p.expiresAt && (
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                  Exp: {new Date(p.expiresAt).toLocaleDateString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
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
            className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <h3 className="font-bold text-base text-clavo-dark">
                {editing._id ? 'Edit Promo Code' : 'New Promo Code'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Code *</label>
              <input
                required
                value={editing.code}
                onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })}
                placeholder="WELCOME15"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Description</label>
              <input
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Type</label>
                <select
                  value={editing.discountType}
                  onChange={(e) => setEditing({ ...editing, discountType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed Amount ({currency})</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Value *</label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editing.value}
                  onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Applies To</label>
                <select
                  value={editing.scope}
                  onChange={(e) => setEditing({ ...editing, scope: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                >
                  {scopes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Min Subtotal</label>
                <input
                  type="number"
                  min="0"
                  value={editing.minSubtotal}
                  onChange={(e) => setEditing({ ...editing, minSubtotal: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Max Discount (0 = none)</label>
                <input
                  type="number"
                  min="0"
                  value={editing.maxDiscount}
                  onChange={(e) => setEditing({ ...editing, maxDiscount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Expiry Date (optional)</label>
                <input
                  type="date"
                  value={editing.expiresAt}
                  onChange={(e) => setEditing({ ...editing, expiresAt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              Active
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
                className="px-5 py-2 rounded-full bg-clavo-burgundy text-white text-xs font-bold"
              >
                {saving ? 'Saving...' : 'Save Promo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
