import React, { useState } from 'react';
import { ShieldCheck, Download, RotateCcw } from 'lucide-react';

export default function SecurityTab({ admin, api, onRefresh, onToast }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [resetPhrase, setResetPhrase] = useState('');
  const [resetting, setResetting] = useState(false);

  async function handleChangePassword(e) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return onToast('New passwords do not match.', 'error');
    }
    if (newPassword.length < 10) {
      return onToast('New password must be at least 10 characters.', 'error');
    }
    setSavingPw(true);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast(res.message || 'Password updated!');
    } catch (err) {
      onToast(err.message || 'Could not update password.', 'error');
    } finally {
      setSavingPw(false);
    }
  }

  async function handleReset() {
    if (resetPhrase !== 'RESET_CLAVO') {
      return onToast('Type RESET_CLAVO exactly to confirm.', 'error');
    }
    setResetting(true);
    try {
      await api.resetDefaults();
      setResetPhrase('');
      onToast('Default catalog & settings restored.');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Reset failed.', 'error');
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-clavo-burgundy" />
          <h3 className="font-bold text-sm text-clavo-dark">Security Status</h3>
        </div>
        <div className="text-xs text-stone-600 space-y-1.5">
          <p>
            Signed in as: <strong className="text-clavo-dark">{admin?.email}</strong>
          </p>
          <p>
            Your admin panel is protected by a secret URL path (<code>ADMIN_ROUTE_SECRET</code>),
            bcrypt password hashing, HttpOnly signed session cookie, CSRF header check, and rate limiting.
          </p>
          <p className="text-stone-500">
            To rotate the secret URL, update <code>ADMIN_ROUTE_SECRET</code> in <code>server/.env</code> and restart the server.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3"
      >
        <h3 className="font-bold text-sm text-clavo-dark">Change Admin Password</h3>
        <p className="text-[11px] text-stone-500">
          Changing your password automatically invalidates all other logged-in admin sessions.
        </p>
        <input
          type="password"
          required
          autoComplete="current-password"
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
        />
        <input
          type="password"
          required
          autoComplete="new-password"
          placeholder="New password (min 10 characters)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
        />
        <input
          type="password"
          required
          autoComplete="new-password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
        />
        <button
          type="submit"
          disabled={savingPw}
          className="px-5 py-2 rounded-full bg-clavo-dark text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
        >
          {savingPw ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-clavo-dark">Backup Export</h3>
        <p className="text-[11px] text-stone-500">
          Download a clean JSON backup of settings, products, comparisons, and promos (excludes admin passwords).
        </p>
        <a
          href={api.exportUrl}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-clavo-cream border border-clavo-gold/50 text-clavo-dark text-xs font-bold hover:bg-clavo-sand"
        >
          <Download className="w-3.5 h-3.5" /> Download JSON Backup
        </a>
      </div>

      <div className="bg-rose-50/70 rounded-2xl border border-rose-200 p-5 space-y-3">
        <h3 className="font-bold text-sm text-rose-900">Danger Zone — Reset Catalog Defaults</h3>
        <p className="text-[11px] text-rose-800">
          Restores default settings, products, comparisons, and promo code. Orders and admin login are kept.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={resetPhrase}
            onChange={(e) => setResetPhrase(e.target.value)}
            placeholder="Type RESET_CLAVO"
            className="px-3 py-2 rounded-xl border border-rose-300 bg-white text-xs font-mono"
          />
          <button
            type="button"
            disabled={resetting || resetPhrase !== 'RESET_CLAVO'}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-700 text-white text-xs font-bold disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {resetting ? 'Resetting...' : 'Reset Defaults'}
          </button>
        </div>
      </div>
    </div>
  );
}
