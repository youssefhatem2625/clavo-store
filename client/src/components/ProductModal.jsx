import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { formatMoney, getStudioImage } from '../utils/safe.js';

export default function ProductModal({
  product,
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
  const imageSrc = product.image || getStudioImage(product.slug, product.variant);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-clavo-cream w-full sm:max-w-md p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto border border-clavo-border"
      >
        <div className="flex items-center justify-between pb-3 border-b border-clavo-border">
          <h3
            id="product-modal-title"
            className="font-serif font-medium uppercase tracking-[0.12em] text-base text-clavo-dark pr-4"
          >
            {product.name}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product dialog"
            className="w-8 h-8 flex items-center justify-center text-clavo-dark hover:text-clavo-burgundy transition shrink-0"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="mt-4 flex gap-4 items-center">
          <div className="w-24 h-24 bg-clavo-sand overflow-hidden shrink-0 border border-clavo-border">
            <img src={imageSrc} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-xl font-bold text-clavo-burgundy">
              {formatMoney(finalUnitPrice, currency)}
            </div>
            {product.description && (
              <p className="text-xs text-clavo-dark/70 mt-1 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {product.sizes?.length > 0 && (
          <div className="mt-5">
            <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-clavo-dark/75 mb-2">
              Choose Size
            </label>
            <div className="grid grid-cols-2 gap-2">
              {product.sizes.map((s, idx) => (
                <button
                  key={`${s.label}-${idx}`}
                  type="button"
                  onClick={() => setSizeIdx(idx)}
                  className={`py-2.5 px-3 border text-xs font-semibold transition ${
                    idx === sizeIdx
                      ? 'border-clavo-burgundy bg-clavo-burgundy text-[#F2E5D5]'
                      : 'border-clavo-border bg-clavo-surface text-clavo-dark hover:border-clavo-dark'
                  }`}
                >
                  {s.label} • {formatMoney(s.price, currency)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <label
            htmlFor="modal-edition"
            className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-clavo-dark/75 mb-1.5"
          >
            Packaging Edition
          </label>
          <select
            id="modal-edition"
            value={currentEdition.label}
            onChange={(e) => setEditionLabel(e.target.value)}
            className="w-full px-3 py-2.5 border border-clavo-border text-xs bg-clavo-surface text-clavo-dark focus:outline-none focus:border-clavo-burgundy"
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
          <label
            htmlFor="modal-note"
            className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-clavo-dark/75 mb-1.5"
          >
            Gift Note (Optional)
          </label>
          <input
            id="modal-note"
            type="text"
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write a short message for the gift card..."
            className="w-full px-3 py-2.5 border border-clavo-border bg-clavo-surface text-xs text-clavo-dark placeholder:text-clavo-dark/45 focus:outline-none focus:border-clavo-burgundy"
          />
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => {
            onAdd(product, currentSize, currentEdition, note.trim());
            onClose();
          }}
          className="mt-6 w-full py-3 bg-clavo-olive text-[#F2E5D5] text-xs uppercase tracking-[0.2em] font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          {product.inStock
            ? `Add to Bag • ${formatMoney(finalUnitPrice, currency)}`
            : 'Currently Out of Stock'}
        </button>
      </div>
    </div>
  );
}
