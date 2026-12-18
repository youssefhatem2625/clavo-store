import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { formatMoney } from '../../utils/safe.js';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function OrdersTab({ orders, currency, api, onRefresh, onToast }) {
  const [filter, setFilter] = useState('all');

  const visible = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  async function updateStatus(orderId, status) {
    try {
      await api.updateOrder(orderId, { status });
      onToast(`Order marked ${status}.`);
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Status update failed.', 'error');
    }
  }

  async function updateNote(orderId, adminNote) {
    try {
      await api.updateOrder(orderId, { adminNote });
      onToast('Note saved.');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Failed to save note.', 'error');
    }
  }

  async function handleDelete(o) {
    if (!window.confirm(`Delete order ${o.orderCode}?`)) return;
    try {
      await api.deleteOrder(o._id);
      onToast('Order deleted.');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Delete failed.', 'error');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-clavo-dark">Orders ({visible.length})</h2>
        <div className="flex flex-wrap gap-1.5">
          {['all', ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize transition ${
                filter === st
                  ? 'bg-clavo-dark text-white'
                  : 'bg-white border border-stone-200 text-stone-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {!visible.length ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-stone-400">
          No orders in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((o) => (
            <div key={o._id} className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-extrabold text-sm text-clavo-burgundy">{o.orderCode}</span>
                  <span className="text-[11px] text-stone-400">
                    {new Date(o.createdAt).toLocaleString()}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-stone-100 text-[10px] font-semibold uppercase text-stone-600">
                    {o.channel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs font-bold bg-stone-50"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(o)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-stone-700">Customer</div>
                  <div className="text-stone-600">{o.customer?.name || '-'}</div>
                  <div className="text-stone-600 font-mono">{o.customer?.phone || '-'}</div>
                  <div className="text-stone-500">{o.customer?.address || '-'}</div>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-stone-700">Items</div>
                  {o.items?.map((item, i) => (
                    <div key={i} className="text-stone-600 flex justify-between gap-2">
                      <span>
                        {item.name} ({item.size}) ×{item.qty}
                        {item.note ? <em className="text-clavo-burgundy"> [{item.note}]</em> : ''}
                      </span>
                      <span className="font-semibold shrink-0">
                        {formatMoney(item.lineSubtotal, o.currency || currency)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-1 border-t border-stone-100 flex justify-between font-extrabold text-clavo-dark">
                    <span>
                      Total {o.promoCode ? `(Promo ${o.promoCode} −${formatMoney(o.discount, o.currency || currency)})` : ''}
                    </span>
                    <span>{formatMoney(o.total, o.currency || currency)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  defaultValue={o.adminNote || ''}
                  placeholder="Internal admin note (press Enter or blur to save)..."
                  onBlur={(e) => {
                    if (e.target.value !== (o.adminNote || '')) updateNote(o._id, e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs bg-stone-50"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
