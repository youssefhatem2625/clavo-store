import React, { useEffect, useState } from 'react';
import { X, Minus, Plus, Trash2, Tag, MessageCircle, Copy, Loader2 } from 'lucide-react';
import BottleSVG from './BottleSVG.jsx';
import { publicApi } from '../api/client.js';
import { copyToClipboard, formatMoney } from '../utils/safe.js';

export default function BagDrawer({
  open,
  onClose,
  bag,
  products,
  settings,
  onChangeQty,
  onRemoveItem,
  onClearBag,
  onToast,
}) {
  const checkout = settings.checkout || {};
  const currency = checkout.currency || 'EGP';
  const brandName = settings.brand?.name || 'CLAVO';

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const subtotal = bag.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  // Re-validate promo automatically when bag changes
  useEffect(() => {
    if (!appliedPromo?.code) return;
    if (!bag.length) {
      setAppliedPromo(null);
      return;
    }
    let cancelled = false;
    publicApi
      .validatePromo(
        appliedPromo.code,
        bag.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          size: i.size,
          edition: i.edition,
          note: i.note,
          qty: i.qty,
        }))
      )
      .then((res) => {
        if (!cancelled) setAppliedPromo(res);
      })
      .catch(() => {
        if (!cancelled) setAppliedPromo(null);
      });
    return () => {
      cancelled = true;
    };
  }, [bag.length, subtotal]);

  if (!open) return null;

  const discount = appliedPromo?.discount || 0;
  const total = Math.max(0, subtotal - discount);

  async function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return onToast('Enter a promo code first.', 'info');
    if (!bag.length) return onToast('Add an item to your bag first.', 'info');
    setPromoLoading(true);
    try {
      const res = await publicApi.validatePromo(
        code,
        bag.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          size: i.size,
          edition: i.edition,
          note: i.note,
          qty: i.qty,
        }))
      );
      setAppliedPromo(res);
      onToast(`${res.code} applied (-${formatMoney(res.discount, currency)})`);
    } catch (err) {
      setAppliedPromo(null);
      onToast(err.message || 'Invalid promo code.', 'error');
    } finally {
      setPromoLoading(false);
    }
  }

  function validateCustomer() {
    if (checkout.requireName && custName.trim().length < 2) {
      onToast('Please enter your full name.', 'error');
      return false;
    }
    if (checkout.requirePhone) {
      const digits = custPhone.replace(/[^\d]/g, '');
      if (digits.length < 8 || digits.length > 15) {
        onToast('Please enter a valid phone number.', 'error');
        return false;
      }
    }
    if (checkout.requireAddress && custAddress.trim().length < 5) {
      onToast('Please enter your delivery address & area.', 'error');
      return false;
    }
    return true;
  }

  async function submitOrder(channel) {
    if (!bag.length) return onToast('Your bag is empty.', 'info');
    if (!validateCustomer()) return;

    setSubmitting(true);
    try {
      const order = await publicApi.createOrder({
        items: bag.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          size: i.size,
          edition: i.edition,
          note: i.note,
          qty: i.qty,
        })),
        promoCode: appliedPromo?.code || '',
        customer: {
          name: custName.trim(),
          phone: custPhone.trim(),
          address: custAddress.trim(),
        },
        channel,
      });

      if (channel === 'whatsapp') {
        window.open(order.whatsappUrl, '_blank', 'noopener,noreferrer');
        onToast(`Order ${order.orderCode} saved! Opening WhatsApp...`);
      } else {
        const copied = await copyToClipboard(order.message);
        onToast(
          copied
            ? `Order ${order.orderCode} copied to clipboard!`
            : `Order ${order.orderCode} saved, but copy was blocked by browser.`,
          copied ? 'success' : 'info'
        );
      }

      onClearBag();
      setAppliedPromo(null);
      setPromoInput('');
    } catch (err) {
      onToast(err.message || 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-clavo-ivory w-full max-w-md h-full flex flex-col shadow-2xl border-l border-clavo-border"
      >
        <div className="px-5 py-4 border-b border-clavo-border flex items-center justify-between">
          <div>
            <h3 className="font-serif font-semibold text-base text-clavo-dark">Your Bag</h3>
            <p className="text-[11px] text-clavo-dark/60">
              {bag.reduce((s, i) => s + i.qty, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-8 h-8 rounded-full bg-clavo-sand/80 hover:bg-clavo-sand flex items-center justify-center text-clavo-dark transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!bag.length ? (
            <div className="text-center text-xs text-stone-400 py-14 space-y-2">
              <p className="font-semibold text-stone-500">Your bag is empty.</p>
              <p>Explore the signature collection and add your favorites.</p>
            </div>
          ) : (
            bag.map((item, idx) => {
              const liveProduct = products.find((p) => p.slug === item.slug);
              return (
                <div
                  key={`${item.slug}-${item.size}-${item.edition}-${item.note}-${idx}`}
                  className="flex gap-3 p-2.5 rounded-2xl border border-stone-200 bg-white"
                >
                  <div className="w-16 h-16 rounded-xl bg-clavo-sand overflow-hidden flex items-center justify-center shrink-0">
                    {liveProduct?.image ? (
                      <img
                        src={liveProduct.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BottleSVG
                        variant={liveProduct?.variant || 'noir'}
                        brandName={brandName}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-bold text-clavo-dark line-clamp-2 leading-snug">
                        {item.name}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="text-stone-400 hover:text-rose-600 transition shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[10px] text-stone-500 mt-0.5">
                      {item.size} • {item.edition}
                    </div>
                    {item.note && (
                      <div className="text-[10px] text-clavo-burgundy italic mt-0.5 break-words">
                        Note: {item.note}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-clavo-dark">
                        {formatMoney(item.unitPrice * item.qty, currency)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onChangeQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold min-w-[16px] text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onChangeQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-clavo-border bg-clavo-cream space-y-3">
          {/* Promo Code */}
          <div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={checkout.promoPlaceholder || 'Enter promo code'}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30 uppercase"
                />
              </div>
              <button
                type="button"
                disabled={promoLoading}
                onClick={handleApplyPromo}
                className="px-4 py-2 rounded-xl bg-clavo-dark text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 transition"
              >
                {promoLoading ? '...' : 'Apply'}
              </button>
            </div>
            {appliedPromo ? (
              <div className="mt-1.5 flex items-center justify-between text-[11px] bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-lg">
                <span>
                  <strong>{appliedPromo.code}</strong> applied (−{formatMoney(discount, currency)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedPromo(null);
                    setPromoInput('');
                  }}
                  className="font-bold hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              checkout.promoHint && (
                <p className="mt-1 text-[10px] text-stone-400">{checkout.promoHint}</p>
              )
            )}
          </div>

          {/* Customer Info */}
          <div className="space-y-2">
            <input
              type="text"
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              placeholder={`Full Name${checkout.requireName ? ' *' : ''}`}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
            />
            <input
              type="tel"
              value={custPhone}
              onChange={(e) => setCustPhone(e.target.value)}
              placeholder={`Phone Number${checkout.requirePhone ? ' *' : ''}`}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
            />
            <input
              type="text"
              value={custAddress}
              onChange={(e) => setCustAddress(e.target.value)}
              placeholder={`Delivery Address & Area${checkout.requireAddress ? ' *' : ''}`}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
            />
          </div>

          {/* Totals */}
          <div className="space-y-1 pt-1 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal, currency)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount ({appliedPromo.code})</span>
                <span>−{formatMoney(discount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold text-clavo-dark pt-1 border-t border-stone-200">
              <span>Total</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting || !bag.length}
            onClick={() => submitOrder('whatsapp')}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-sm bg-clavo-olive text-clavo-cream text-xs font-semibold uppercase tracking-[0.14em] hover:opacity-90 disabled:opacity-50 transition shadow"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MessageCircle className="w-4 h-4" />
            )}
            <span>Order via WhatsApp</span>
          </button>

          {checkout.showCopyOrder !== false && (
            <button
              type="button"
              disabled={submitting || !bag.length}
              onClick={() => submitOrder('copy')}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full border border-stone-300 text-stone-700 text-[11px] font-semibold hover:bg-white disabled:opacity-50 transition"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Order Summary</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
