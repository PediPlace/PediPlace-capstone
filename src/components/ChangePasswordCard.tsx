import React, { useState } from 'react';
import { changePassword, MIN_PASSWORD_LENGTH } from '../lib/auth';

const ERROR_TEXT: Record<string, string> = {
  wrong_current: 'Your current password is not correct.',
  weak: 'That password is too weak. Try a longer one.',
  same: 'Your new password must be different from your current one.',
  signed_out: 'Your session has ended. Please sign in again.',
  not_configured: 'Sign-in is not configured yet. Please contact an administrator.',
};

const INPUT_CLASS =
  'w-full text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 px-3 py-2 rounded-lg focus:outline-none focus:border-blue-400';

export default function ChangePasswordCard() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setDone(false);
    if (next.length < MIN_PASSWORD_LENGTH) {
      setError(`Your new password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (next !== confirm) {
      setError('The new passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      setDone(true);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(ERROR_TEXT[code] ?? 'Could not change your password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const fields: { id: string; label: string; value: string; set: (v: string) => void; autoComplete: string }[] = [
    { id: 'current-password', label: 'Current password', value: current, set: setCurrent, autoComplete: 'current-password' },
    { id: 'new-password', label: 'New password', value: next, set: setNext, autoComplete: 'new-password' },
    { id: 'confirm-password', label: 'Confirm new password', value: confirm, set: setConfirm, autoComplete: 'new-password' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800">
        <h3 className="text-sm font-bold text-gray-800 dark:text-slate-200">Change Password</h3>
      </div>
      <form onSubmit={handleSubmit} className="px-6 py-4 space-y-3 max-w-sm">
        {fields.map((f) => (
          <div key={f.id}>
            <label htmlFor={f.id} className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">
              {f.label}
            </label>
            <input
              id={f.id}
              type="password"
              value={f.value}
              onChange={(e) => { f.set(e.target.value); setError(''); setDone(false); }}
              autoComplete={f.autoComplete}
              required
              className={INPUT_CLASS}
            />
          </div>
        ))}
        <p className="text-xs text-gray-400 dark:text-slate-500">At least {MIN_PASSWORD_LENGTH} characters.</p>
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {done && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">Your password has been changed.</p>}
        <button
          type="submit"
          disabled={saving}
          className="text-sm font-semibold bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Change password'}
        </button>
      </form>
    </div>
  );
}
