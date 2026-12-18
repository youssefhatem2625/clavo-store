import React from 'react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-6">
      <div className="max-w-sm w-full bg-white rounded-3xl border border-stone-200 p-8 text-center shadow-sm space-y-3">
        <div className="font-serif text-5xl font-bold text-clavo-burgundy">404</div>
        <h1 className="text-base font-bold text-clavo-dark">Page not found</h1>
        <p className="text-xs text-stone-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <a
          href="/"
          className="inline-block mt-2 px-5 py-2.5 rounded-full bg-clavo-dark text-white text-xs font-bold hover:opacity-90 transition"
        >
          Back to Store
        </a>
      </div>
    </div>
  );
}
