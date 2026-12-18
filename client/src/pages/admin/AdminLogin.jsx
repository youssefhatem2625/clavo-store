import React, { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';

export default function AdminLogin({ api, onAuthenticated, onToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      onAuthenticated(res.admin);
      onToast('Signed in to Admin Console.');
    } catch (err) {
      onToast(err.message || 'Sign in failed.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-clavo-cream p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-clavo-ivory rounded-3xl border border-clavo-border p-6 sm:p-7 shadow-xl space-y-4"
      >
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 mx-auto rounded-full bg-clavo-burgundy text-clavo-gold flex items-center justify-center shadow">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif font-bold text-xl text-clavo-dark">CLAVO Console</h1>
          <p className="text-xs text-stone-500">Protected administrator access</p>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold text-stone-700 mb-1">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
            />
          </div>
          <div>
            <label htmlFor="admin-pass" className="block text-xs font-bold text-stone-700 mb-1">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-clavo-burgundy text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition shadow"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{loading ? 'Verifying...' : 'Sign In'}</span>
        </button>
      </form>
    </div>
  );
}
