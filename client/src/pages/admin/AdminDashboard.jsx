import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Scale,
  Palette,
  Tag,
  ShoppingCart,
  Shield,
  LogOut,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { createAdminApi } from '../../api/client.js';
import AdminLogin from './AdminLogin.jsx';
import OverviewTab from './OverviewTab.jsx';
import ProductsTab from './ProductsTab.jsx';
import ComparisonsTab from './ComparisonsTab.jsx';
import SettingsTab from './SettingsTab.jsx';
import PromosTab from './PromosTab.jsx';
import OrdersTab from './OrdersTab.jsx';
import SecurityTab from './SecurityTab.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'comparisons', label: 'Comparisons', icon: Scale },
  { id: 'settings', label: 'Site & Theme', icon: Palette },
  { id: 'promos', label: 'Promo Codes', icon: Tag },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function AdminDashboard({ secretSlug, initialAuth, initialAdmin, onToast }) {
  const api = useMemo(() => createAdminApi(secretSlug), [secretSlug]);

  const [admin, setAdmin] = useState(initialAuth ? initialAdmin : null);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState(null);
  const [settings, setSettings] = useState(null);
  const [products, setProducts] = useState([]);
  const [comparisons, setComparisons] = useState([]);
  const [promos, setPromos] = useState([]);
  const [orders, setOrders] = useState([]);

  async function loadAll() {
    setLoading(true);
    try {
      const [ov, st, pr, cp, pm, ord] = await Promise.all([
        api.overview(),
        api.getSettings(),
        api.listProducts(),
        api.listComparisons(),
        api.listPromos(),
        api.listOrders(),
      ]);
      setOverview(ov);
      setSettings(st.settings);
      setProducts(pr.products || []);
      setComparisons(cp.comparisons || []);
      setPromos(pm.promos || []);
      setOrders(ord.orders || []);
    } catch (err) {
      if (err.status === 401) {
        setAdmin(null);
        onToast('Session expired. Please sign in again.', 'info');
      } else {
        onToast(err.message || 'Failed to load dashboard data.', 'error');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (admin) loadAll();
  }, [Boolean(admin)]);

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Ignore logout failure
    }
    setAdmin(null);
    onToast('Signed out.');
  }

  if (!admin) {
    return (
      <AdminLogin
        api={api}
        onAuthenticated={(user) => setAdmin(user)}
        onToast={onToast}
      />
    );
  }

  const brandName = settings?.brand?.name || 'CLAVO';
  const currency = settings?.checkout?.currency || 'EGP';

  return (
    <div className="min-h-screen bg-clavo-cream flex flex-col lg:flex-row overflow-x-clip">
      {/* Sidebar */}
      <aside className="lg:w-60 bg-clavo-ivory border-b lg:border-b-0 lg:border-r border-clavo-border p-3 sm:p-4 flex flex-col gap-3 sm:gap-4 shrink-0">
        <div className="flex items-center justify-between lg:block">
          <div>
            <div className="font-serif font-bold text-lg tracking-[0.12em] text-clavo-dark">
              {brandName}
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-clavo-burgundy">
              Admin Console
            </div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-stone-100 text-[11px] font-bold text-clavo-dark"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Store
          </a>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 inline-flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-clavo-burgundy text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 mt-auto pt-4 border-t border-stone-100">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-clavo-cream border border-clavo-gold/40 text-xs font-bold text-clavo-dark hover:bg-clavo-sand transition"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Live Store
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-100 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div>
            <h1 className="text-lg font-extrabold text-clavo-dark capitalize">
              {TABS.find((t) => t.id === tab)?.label}
            </h1>
            <p className="text-[11px] text-stone-500">{admin.email}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={loadAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-stone-200 bg-white text-xs font-semibold text-stone-600"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {tab === 'overview' && (
          <OverviewTab overview={overview} currency={currency} onNavigate={setTab} />
        )}
        {tab === 'products' && (
          <ProductsTab
            products={products}
            categories={settings?.catalog?.categories}
            brandName={brandName}
            currency={currency}
            api={api}
            onRefresh={loadAll}
            onToast={onToast}
          />
        )}
        {tab === 'comparisons' && (
          <ComparisonsTab
            comparisons={comparisons}
            products={products}
            brandName={brandName}
            currency={currency}
            api={api}
            onRefresh={loadAll}
            onToast={onToast}
          />
        )}
        {tab === 'settings' && settings && (
          <SettingsTab
            initialSettings={settings}
            api={api}
            onRefresh={loadAll}
            onToast={onToast}
          />
        )}
        {tab === 'promos' && (
          <PromosTab
            promos={promos}
            currency={currency}
            categories={settings?.catalog?.categories}
            api={api}
            onRefresh={loadAll}
            onToast={onToast}
          />
        )}
        {tab === 'orders' && (
          <OrdersTab
            orders={orders}
            currency={currency}
            api={api}
            onRefresh={loadAll}
            onToast={onToast}
          />
        )}
        {tab === 'security' && (
          <SecurityTab
            admin={admin}
            api={api}
            onRefresh={loadAll}
            onToast={onToast}
          />
        )}
      </div>
    </div>
  );
}
