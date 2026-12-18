import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast?.message) return null;
  const Icon =
    toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;
  const toneClass =
    toast.tone === 'error'
      ? 'bg-rose-700 text-white'
      : toast.tone === 'info'
        ? 'bg-stone-800 text-white'
        : 'bg-clavo-dark text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold shadow-xl max-w-[92vw] ${toneClass}`}
    >
      <Icon className="w-4 h-4 shrink-0 text-clavo-gold" />
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
