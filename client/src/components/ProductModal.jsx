import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import BottleSVG from './BottleSVG.jsx';
import { formatMoney } from '../utils/safe.js';

export default function ProductModal({
  product,
  brandName,
  currency,
  editions,
  onClose,
  onAdd,
}) {
  const safeEditions = editions?.length
    ? editions
    : [{ id: 'standard', label: 'Standard Signature Bottle', extraPrice: 0 }];

  const [sizeIdx, setSizeIdx] = useState(0);
  const [editionLabel, setEditionLabel] = useState(safeEditions[0].label);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!product) return;
    setSizeIdx(0);
    setEditionLabel(safeEditions[0].label);
    setNote('');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const currentSize = product.sizes?.[sizeIdx] || product.sizes?.[0] || { label: 'Standard', price: 0 };
  const currentEdition = safeEditions.find((e) => e.label === editionLabel) || safeEditions[0];
  const finalUnitPrice = Number(currentSize.price) + Number(currentEdition.extraPrice || 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-clavo-ivory w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto border border-clavo-border"
      >
        <div className="flex items-center justify-between pb-3 border-b border-clavo-border/70">
          <h3 id="product-modal-title" className="font-serif font-semibold text-base text-clavo-dark pr-4">
            {product.name}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product dialog"
            className="w-8 h-8 rounded-full bg-clavo-sand/80 hover:bg-clavo-sand flex items-center justify-center text-clavo-dark transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex gap-3.5 items-center">
          <div className="w-24 h-24 rounded-2xl bg-clavo-sand flex items-center justify-center overflow-hidden shrink-0 border border-stone-200">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <BottleSVG variant={product.variant} brandName={brandName} />
            )}
          </div>
          <div>
            <div className="text-xl font-extrabold text-clavo-burgundy">
              {formatMoney(finalUnitPrice, currency)}
            </div>
            {product.description && (
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {product.sizes?.length > 0 && (
          <div className="mt-4">
            <label className="block text-xs font-bold text-stone-700 mb-2">Choose Size</label>
            <div className="grid grid-cols-2 gap-2">
              {product.sizes.map((s, idx) => (
                <button
                  key={`${s.label}-${idx}`}
                  type="button"
                  onClick={() => setSizeIdx(idx)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    idx === sizeIdx
                      ? 'border-clavo-burgundy bg-clavo-burgundy/10 text-clavo-burgundy'
                      : 'border-stone-200 text-stone-700 hover:border-stone-400'
                  }`}
                >
                  {s.label} • {formatMoney(s.price, currency)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <label htmlFor="modal-edition" className="block text-xs font-bold text-stone-700 mb-1.5">
            Packaging Edition
          </label>
          <select
            id="modal-edition"
            value={currentEdition.label}
            onChange={(e) => setEditionLabel(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
          >
            {safeEditions.map((ed) => (
              <option key={ed.id} value={ed.label}>
                {ed.label}
                {Number(ed.extraPrice) > 0
                  ? ` (+${formatMoney(ed.extraPrice, currency)})`
                  : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4">
          <label htmlFor="modal-note" className="block text-xs font-bold text-stone-700 mb-1.5">
            Gift Note (Optional)
          </label>
          <input
            id="modal-note"
            type="text"
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write a short message for the gift card..."
            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
          />
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => {
            onAdd(product, currentSize, currentEdition, note.trim());
            onClose();
          }}
          className="mt-5 w-full py-3 rounded-sm bg-clavo-olive text-clavo-cream text-xs uppercase tracking-[0.14em] font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition shadow"
        >
          {product.inStock
            ? `Add to Bag • ${formatMoney(finalUnitPrice, currency)}`
            : 'Currently Out of Stock'}
        </button>
      </div>
    </div>
  );
}
