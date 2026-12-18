import React, { useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import ImageUploadField from './ImageUploadField.jsx';
import { applyThemeVars } from '../../utils/safe.js';

function SectionCard({ title, description, children }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
      <div>
        <h3 className="font-bold text-sm text-clavo-dark">{title}</h3>
        {description && <p className="text-[11px] text-stone-500 mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsTab({ initialSettings, api, onRefresh, onToast }) {
  const [form, setForm] = useState(() => structuredClone(initialSettings));
  const [saving, setSaving] = useState(false);

  const setField = (section, key, value) =>
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        brand: {
          name: form.brand.name,
          subtitle: form.brand.subtitle,
          monogram: form.brand.monogram,
          pageTitle: form.brand.pageTitle,
          metaDescription: form.brand.metaDescription,
          logoUrl: form.brand.logoUrl || '',
          logoMediaId: form.brand.logoMediaId || null,
        },
        announcement: form.announcement,
        theme: form.theme,
        header: form.header,
        hero: {
          badge: form.hero.badge,
          title: form.hero.title,
          subtitle: form.hero.subtitle,
          useLivePricingSummary: form.hero.useLivePricingSummary,
          primaryCtaText: form.hero.primaryCtaText,
          primaryCtaHref: form.hero.primaryCtaHref,
          secondaryCtaText: form.hero.secondaryCtaText,
          secondaryCtaMessage: form.hero.secondaryCtaMessage,
          imageUrl: form.hero.imageUrl || '',
          imageMediaId: form.hero.imageMediaId || null,
        },
        catalog: {
          ...form.catalog,
          categories: form.catalog.categories
            .map((c) => ({ id: c.id.trim(), label: c.label.trim() }))
            .filter((c) => c.id && c.label),
        },
        comparison: form.comparison,
        checkout: {
          ...form.checkout,
          editions: form.checkout.editions
            .map((ed) => ({
              id: ed.id.trim() || ed.label.toLowerCase().replace(/\s+/g, '-'),
              label: ed.label.trim(),
              extraPrice: Number(ed.extraPrice) || 0,
            }))
            .filter((ed) => ed.label),
        },
        footer: form.footer,
      };
      const res = await api.updateSettings(payload);
      setForm(structuredClone(res.settings));
      applyThemeVars(res.settings.theme);
      onToast('All site settings saved & live!');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-2 sticky top-0 z-20 bg-clavo-cream/95 backdrop-blur py-2 -mt-2">
        <div>
          <h2 className="text-base font-bold text-clavo-dark">Site Content, Branding & Theme</h2>
          <p className="text-xs text-stone-500">Every text, image, color, category, and checkout setting.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-clavo-burgundy text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 shadow"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
        </button>
      </div>

      {/* Brand */}
      <SectionCard title="Brand & SEO" description="Logo, brand wordmark, browser tab title, and meta description.">
        <ImageUploadField
          label="Brand Logo"
          imageUrl={form.brand.logoUrl}
          imageMediaId={form.brand.logoMediaId}
          previewUrl={form.brand.logoPreview}
          purpose="logo"
          api={api}
          onToast={onToast}
          onChange={(patch) =>
            setForm((prev) => ({
              ...prev,
              brand: {
                ...prev.brand,
                logoUrl: patch.imageUrl,
                logoMediaId: patch.imageMediaId,
                logoPreview: patch.previewUrl,
              },
            }))
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Brand Name</label>
            <input
              value={form.brand.name}
              onChange={(e) => setField('brand', 'name', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Subtitle</label>
            <input
              value={form.brand.subtitle}
              onChange={(e) => setField('brand', 'subtitle', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Monogram Fallback</label>
            <input
              maxLength={3}
              value={form.brand.monogram}
              onChange={(e) => setField('brand', 'monogram', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-stone-700 mb-1">Page Title</label>
            <input
              value={form.brand.pageTitle}
              onChange={(e) => setField('brand', 'pageTitle', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-stone-700 mb-1">Meta Description</label>
            <textarea
              rows={2}
              value={form.brand.metaDescription}
              onChange={(e) => setField('brand', 'metaDescription', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
        </div>
      </SectionCard>

      {/* Theme */}
      <SectionCard title="Theme Colors" description="Change your storefront palette live (burgundy, cream, olive, espresso, gold).">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            ['primary', 'Burgundy'],
            ['primaryDark', 'Wine Dark'],
            ['olive', 'Olive CTA'],
            ['dark', 'Espresso'],
            ['cream', 'Linen BG'],
            ['sand', 'Sand Card'],
            ['gold', 'Gold'],
          ].map(([key, label]) => (
            <label key={key} className="space-y-1 block">
              <span className="text-[11px] font-bold text-stone-600">{label}</span>
              <div className="flex items-center gap-2 border border-stone-200 rounded-xl p-1.5 bg-white">
                <input
                  type="color"
                  value={form.theme[key] || '#3D4024'}
                  onChange={(e) => setField('theme', key, e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent shrink-0"
                />
                <input
                  type="text"
                  value={form.theme[key] || '#3D4024'}
                  onChange={(e) => setField('theme', key, e.target.value)}
                  className="w-full min-w-0 text-[11px] font-mono outline-none"
                />
              </div>
            </label>
          ))}
        </div>
      </SectionCard>

      {/* Announcement */}
      <SectionCard title="Top Announcement Bar">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
          <input
            type="checkbox"
            checked={form.announcement.enabled}
            onChange={(e) => setField('announcement', 'enabled', e.target.checked)}
          />
          Show announcement bar above header
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-stone-700 mb-1">Banner Text</label>
            <input
              value={form.announcement.text}
              onChange={(e) => setField('announcement', 'text', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <label className="block">
            <span className="text-xs font-bold text-stone-700 mb-1 block">Background</span>
            <input
              type="color"
              value={form.announcement.bgColor}
              onChange={(e) => setField('announcement', 'bgColor', e.target.value)}
              className="w-full h-9 rounded-xl border border-stone-200 cursor-pointer"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-stone-700 mb-1 block">Text Color</span>
            <input
              type="color"
              value={form.announcement.textColor}
              onChange={(e) => setField('announcement', 'textColor', e.target.value)}
              className="w-full h-9 rounded-xl border border-stone-200 cursor-pointer"
            />
          </label>
        </div>
      </SectionCard>

      {/* Hero */}
      <SectionCard title="Hero Banner">
        <ImageUploadField
          label="Hero Image"
          imageUrl={form.hero.imageUrl}
          imageMediaId={form.hero.imageMediaId}
          previewUrl={form.hero.imagePreview}
          fallbackVariant="duo"
          brandName={form.brand.name}
          purpose="hero"
          api={api}
          onToast={onToast}
          onChange={(patch) =>
            setForm((prev) => ({
              ...prev,
              hero: {
                ...prev.hero,
                imageUrl: patch.imageUrl,
                imageMediaId: patch.imageMediaId,
                imagePreview: patch.previewUrl,
              },
            }))
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Eyebrow Badge</label>
            <input
              value={form.hero.badge}
              onChange={(e) => setField('hero', 'badge', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Search Placeholder</label>
            <input
              value={form.header.searchPlaceholder}
              onChange={(e) => setField('header', 'searchPlaceholder', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-stone-700 mb-1">Headline</label>
            <input
              value={form.hero.title}
              onChange={(e) => setField('hero', 'title', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={form.hero.useLivePricingSummary}
                onChange={(e) => setField('hero', 'useLivePricingSummary', e.target.checked)}
              />
              Auto-generate pricing summary from live products
            </label>
            <textarea
              rows={2}
              value={form.hero.subtitle}
              onChange={(e) => setField('hero', 'subtitle', e.target.value)}
              placeholder="Custom hero subtitle (used when auto-summary is off)"
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Primary Button Text</label>
            <input
              value={form.hero.primaryCtaText}
              onChange={(e) => setField('hero', 'primaryCtaText', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Primary Button Link</label>
            <input
              value={form.hero.primaryCtaHref}
              onChange={(e) => setField('hero', 'primaryCtaHref', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">WhatsApp Button Text</label>
            <input
              value={form.hero.secondaryCtaText}
              onChange={(e) => setField('hero', 'secondaryCtaText', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">WhatsApp Prefilled Message</label>
            <input
              value={form.hero.secondaryCtaMessage}
              onChange={(e) => setField('hero', 'secondaryCtaMessage', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
        </div>
      </SectionCard>

      {/* Catalog & Categories */}
      <SectionCard title="Catalog, Delivery Badge & Category Pills">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Catalog Heading</label>
            <input
              value={form.catalog.title}
              onChange={(e) => setField('catalog', 'title', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Catalog Subtitle</label>
            <input
              value={form.catalog.subtitle}
              onChange={(e) => setField('catalog', 'subtitle', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={form.catalog.showDeliveryBadge}
                onChange={(e) => setField('catalog', 'showDeliveryBadge', e.target.checked)}
              />
              Show delivery badge on product cards
            </label>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Badge Primary Text</label>
            <input
              value={form.catalog.deliveryPrimaryText}
              onChange={(e) => setField('catalog', 'deliveryPrimaryText', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Badge Secondary Text</label>
            <input
              value={form.catalog.deliverySecondaryText}
              onChange={(e) => setField('catalog', 'deliverySecondaryText', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-stone-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Category Pills</span>
            <button
              type="button"
              onClick={() =>
                setField('catalog', 'categories', [
                  ...form.catalog.categories,
                  { id: 'New', label: 'New' },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-clavo-burgundy hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Category
            </button>
          </div>
          {form.catalog.categories.map((cat, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                value={cat.id}
                placeholder="Match ID (e.g. Singles)"
                onChange={(e) => {
                  const next = [...form.catalog.categories];
                  next[idx] = { ...next[idx], id: e.target.value };
                  setField('catalog', 'categories', next);
                }}
                className="flex-1 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-mono"
              />
              <input
                value={cat.label}
                placeholder="Button Label"
                onChange={(e) => {
                  const next = [...form.catalog.categories];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setField('catalog', 'categories', next);
                }}
                className="flex-1 px-3 py-1.5 rounded-xl border border-stone-200 text-xs"
              />
              {form.catalog.categories.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'catalog',
                      'categories',
                      form.catalog.categories.filter((_, i) => i !== idx)
                    )
                  }
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Comparison Section */}
      <SectionCard title="Comparison Section Settings">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
          <input
            type="checkbox"
            checked={form.comparison.enabled}
            onChange={(e) => setField('comparison', 'enabled', e.target.checked)}
          />
          Show “Same Scent, Less Budget” section
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Eyebrow</label>
            <input
              value={form.comparison.eyebrow}
              onChange={(e) => setField('comparison', 'eyebrow', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Title</label>
            <input
              value={form.comparison.title}
              onChange={(e) => setField('comparison', 'title', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-stone-700 mb-1">Subtitle</label>
            <input
              value={form.comparison.subtitle}
              onChange={(e) => setField('comparison', 'subtitle', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Men Tab Label</label>
            <input
              value={form.comparison.menLabel}
              onChange={(e) => setField('comparison', 'menLabel', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Women Tab Label</label>
            <input
              value={form.comparison.womenLabel}
              onChange={(e) => setField('comparison', 'womenLabel', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
        </div>
      </SectionCard>

      {/* Checkout & Packaging */}
      <SectionCard title="Checkout, WhatsApp & Packaging Editions">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">WhatsApp Number (international digits)</label>
            <input
              value={form.checkout.whatsappNumber}
              onChange={(e) => setField('checkout', 'whatsappNumber', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Currency Label</label>
            <input
              value={form.checkout.currency}
              onChange={(e) => setField('checkout', 'currency', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Promo Input Placeholder</label>
            <input
              value={form.checkout.promoPlaceholder}
              onChange={(e) => setField('checkout', 'promoPlaceholder', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Promo Hint Text</label>
            <input
              value={form.checkout.promoHint}
              onChange={(e) => setField('checkout', 'promoHint', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold text-stone-700">
          {[
            ['requireName', 'Require Name'],
            ['requirePhone', 'Require Phone'],
            ['requireAddress', 'Require Address'],
            ['showCopyOrder', 'Show Copy Order Button'],
          ].map(([k, label]) => (
            <label key={k} className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.checkout[k])}
                onChange={(e) => setField('checkout', k, e.target.checked)}
              />
              {label}
            </label>
          ))}
        </div>

        <div className="space-y-2 pt-2 border-t border-stone-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Packaging Editions</span>
            <button
              type="button"
              onClick={() =>
                setField('checkout', 'editions', [
                  ...form.checkout.editions,
                  { id: `ed-${Date.now().toString(36)}`, label: '', extraPrice: 0 },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-clavo-burgundy hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Edition
            </button>
          </div>
          {form.checkout.editions.map((ed, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                value={ed.label}
                placeholder="Edition Label"
                onChange={(e) => {
                  const next = [...form.checkout.editions];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setField('checkout', 'editions', next);
                }}
                className="flex-1 px-3 py-1.5 rounded-xl border border-stone-200 text-xs"
              />
              <input
                type="number"
                min="0"
                value={ed.extraPrice}
                placeholder="Extra"
                onChange={(e) => {
                  const next = [...form.checkout.editions];
                  next[idx] = { ...next[idx], extraPrice: e.target.value };
                  setField('checkout', 'editions', next);
                }}
                className="w-24 px-3 py-1.5 rounded-xl border border-stone-200 text-xs"
              />
              {form.checkout.editions.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'checkout',
                      'editions',
                      form.checkout.editions.filter((_, i) => i !== idx)
                    )
                  }
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Footer */}
      <SectionCard title="Footer & Social Links">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Footer Title</label>
            <input
              value={form.footer.title}
              onChange={(e) => setField('footer', 'title', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Location / Tagline</label>
            <input
              value={form.footer.tagline}
              onChange={(e) => setField('footer', 'tagline', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Displayed Phone Label</label>
            <input
              value={form.footer.whatsappLabel}
              onChange={(e) => setField('footer', 'whatsappLabel', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Copyright Text</label>
            <input
              value={form.footer.copyright}
              onChange={(e) => setField('footer', 'copyright', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Instagram URL</label>
            <input
              value={form.footer.instagramUrl}
              onChange={(e) => setField('footer', 'instagramUrl', e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">TikTok URL</label>
            <input
              value={form.footer.tiktokUrl}
              onChange={(e) => setField('footer', 'tiktokUrl', e.target.value)}
              placeholder="https://tiktok.com/@..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-stone-700 mb-1">Facebook URL</label>
            <input
              value={form.footer.facebookUrl}
              onChange={(e) => setField('footer', 'facebookUrl', e.target.value)}
              placeholder="https://facebook.com/..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
        </div>
      </SectionCard>
    </form>
  );
}
