import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { publicApi } from './api/client.js';
import StorefrontPage from './pages/StorefrontPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import Toast from './components/Toast.jsx';

// Lazy-loaded so ordinary visitors never even download the admin console code
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));

export default function App() {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone });
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const isHome = rawPath === '/';
  const singleSegment = /^\/([A-Za-z0-9_-]{8,128})$/.exec(rawPath);
  const candidateSlug = singleSegment ? singleSegment[1] : null;

  const [gateState, setGateState] = useState(
    isHome ? { status: 'home' } : candidateSlug ? { status: 'checking' } : { status: 'not-found' }
  );

  useEffect(() => {
    if (!candidateSlug) return;
    let cancelled = false;
    publicApi
      .checkGate(candidateSlug)
      .then((res) => {
        if (cancelled) return;
        setGateState({
          status: 'authorized-route',
          authenticated: Boolean(res.authenticated),
          admin: res.admin || null,
        });
      })
      .catch(() => {
        if (!cancelled) setGateState({ status: 'not-found' });
      });
    return () => {
      cancelled = true;
    };
  }, [candidateSlug]);

  let content = null;
  if (gateState.status === 'home') {
    content = <StorefrontPage onToast={showToast} />;
  } else if (gateState.status === 'checking') {
    content = (
      <div className="min-h-screen flex items-center justify-center bg-clavo-cream text-xs text-stone-500">
        Loading...
      </div>
    );
  } else if (gateState.status === 'authorized-route') {
    content = (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-clavo-cream text-xs text-stone-500">
            Loading console...
          </div>
        }
      >
        <AdminDashboard
          secretSlug={candidateSlug}
          initialAuth={gateState.authenticated}
          initialAdmin={gateState.admin}
          onToast={showToast}
        />
      </Suspense>
    );
  } else {
    content = <NotFoundPage />;
  }

  return (
    <>
      {content}
      <Toast toast={toast} />
    </>
  );
}
