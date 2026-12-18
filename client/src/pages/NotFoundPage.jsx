import React from 'react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-6">
      <div className="max-w-sm w-full bg-clavo-surface border border-clavo-border p-8 text-center space-y-3">
        <div className="font-serif text-5xl font-medium text-clavo-burgundy">404</div>
        <h1 className="text-base font-serif uppercase tracking-[0.16em] text-clavo-dark">
          Page not found
        </h1>
        <p className="text-xs text-clavo-dark/65">
          The page you are looking for does not exist or has been moved.
        </p>
        <a
          href="/"
          className="inline-block mt-3 px-6 py-2.5 bg-clavo-olive text-[#F2E5D5] text-xs uppercase tracking-[0.18em] font-medium hover:opacity-90 transition"
        >
          Back to Store
        </a>
      </div>
    </div>
  );
}
