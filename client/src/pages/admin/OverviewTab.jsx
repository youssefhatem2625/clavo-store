import React from 'react';
import { Package, Tag, ShoppingCart, DollarSign, Scale, Image as ImageIcon } from 'lucide-react';
import { formatMoney } from '../../utils/safe.js';

const STATUS_BADGES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-sky-100 text-sky-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-rose-100 text-rose-800',
};

export default function OverviewTab({ overview, currency = 'EGP', onNavigate }) {
  if (!overview) return null;

  const cards = [
    {
      label: 'Active Products',
      value: `${overview.products.active} / ${overview.products.total}`,
      sub: overview.products.outOfStock > 0 ? `${overview.products.outOfStock} out of stock` : 'All in stock',
      icon: Package,
      tab: 'products',
    },
    {
      label: 'Total Orders',
      value: overview.orders.total,
      sub: `${overview.orders.byStatus.pending || 0} pending review`,
      icon: ShoppingCart,
      tab: 'orders',
    },
    {
      label: 'Confirmed Revenue',
      value: formatMoney(overview.orders.revenueConfirmed, currency),
      sub: `Pending: ${formatMoney(overview.orders.pipelineValue, currency)}`,
      icon: DollarSign,
      tab: 'orders',
    },
    {
      label: 'Active Promos',
      value: overview.activePromos,
      sub: `${overview.comparisons} comparison items`,
      icon: Tag,
      tab: 'promos',
    },
  ];

  const storageKB = Math.round((overview.media?.totalBytes || 0) / 1024);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.tab)}
              className="text-left bg-white rounded-2xl border border-stone-200 p-4 shadow-sm hover:border-clavo-burgundy/40 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500">{c.label}</span>
                <Icon className="w-4 h-4 text-clavo-burgundy" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-clavo-dark">{c.value}</div>
              <div className="mt-1 text-[11px] text-stone-500">{c.sub}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-clavo-dark">Recent Orders</h3>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="text-xs font-semibold text-clavo-burgundy hover:underline"
            >
              View all
            </button>
          </div>

          {!overview.recentOrders?.length ? (
            <p className="text-xs text-stone-400 py-8 text-center">No orders submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-stone-400 border-b border-stone-100">
                    <th className="py-2 pr-3 font-semibold">Code</th>
                    <th className="py-2 pr-3 font-semibold">Customer</th>
                    <th className="py-2 pr-3 font-semibold">Total</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentOrders.map((o) => (
                    <tr key={o._id} className="border-b border-stone-50 last:border-0">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-clavo-dark">
                        {o.orderCode}
                      </td>
                      <td className="py-2.5 pr-3 text-stone-600">
                        {o.customer?.name || '-'}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-clavo-dark">
                        {formatMoney(o.total, o.currency || currency)}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            STATUS_BADGES[o.status] || 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-clavo-dark">Quick Status</h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50">
              <span className="inline-flex items-center gap-2 text-stone-600 font-medium">
                <ImageIcon className="w-4 h-4 text-clavo-burgundy" />
                Stored Images
              </span>
              <span className="font-bold text-clavo-dark">
                {overview.media?.count || 0} ({storageKB} KB)
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50">
              <span className="inline-flex items-center gap-2 text-stone-600 font-medium">
                <Scale className="w-4 h-4 text-clavo-burgundy" />
                Comparison Cards
              </span>
              <span className="font-bold text-clavo-dark">{overview.comparisons}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="w-full py-2.5 rounded-xl bg-clavo-dark text-white text-xs font-bold hover:opacity-90 transition"
            >
              Manage Products & Prices
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="w-full py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-50 transition"
            >
              Edit Texts, Logo & Colors
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
