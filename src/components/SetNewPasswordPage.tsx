import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { MIN_PASSWORD_LENGTH, finishPasswordReset } from '../lib/auth';

/*
 * Shown when someone opens a password-reset link from their email (see lib/auth.ts).
 * Supabase has already signed them in through the link; this saves the new password.
 */

const ERROR_TEXT: Record<string, string> = {
  weak: 'That password is too weak. Try a longer one with a mix of words, numbers and symbols.',
  same: 'The new password must be different from your old one.',
  failed: "Couldn't save the password. The link may have expired: request a new one from the sign-in page.",
  not_configured: 'Sign-in is not configured yet. Please contact an administrator.',
};

interface SetNewPasswordPageProps {
  email: string;
  onDone: () => void;
  onCancel: () => void;
}

export default function SetNewPasswordPage({ email, onDone, onCancel }: SetNewPasswordPageProps) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setSaving(true);
    setError('');
    try {
      await finishPasswordReset(password);
      onDone();
    } catch (err) {
      setError(ERROR_TEXT[err instanceof Error ? err.message : ''] ?? ERROR_TEXT.failed);
      setSaving(false);
    }
  };

  const input =
    'w-full bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 pl-10 pr-12 py-3 rounded-xl focus:outline-none focus:border-pedi-400 focus:ring-2 focus:ring-pedi-100 transition-all text-sm';

  return (
    <div className="min-h-screen bg-gradient-to-br from-pedi-50 via-white to-pedi-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">PediPlace</h1>
          <p className="text-gray-500 mt-1 text-sm">Staff portal</p>
        </div>
        <form onSubmit={(e) => void submit(e)} className="bg-white border border-pedi-100 rounded-2xl p-8 shadow-xl shadow-pedi-500/10 space-y-4">
          <div>
            <p className="text-sm font-semibold text-gray-700">Set a new password</p>
            {email && <p className="text-xs text-gray-500 mt-1">For {email}</p>}
          </div>

          {(['password', 'confirm'] as const).map((field) => (
            <div key={field}>
              <label htmlFor={`new-${field}`} className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {field === 'password' ? 'New password' : 'Confirm new password'}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  id={`new-${field}`}
                  type={show ? 'text' : 'password'}
                  value={field === 'password' ? password : confirm}
                  onChange={(e) => { (field === 'password' ? setPassword : setConfirm)(e.target.value); setError(''); }}
                  className={input}
                  autoComplete="new-password"
                  required
                />
                {field === 'password' && (
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-pedi-500"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
          ))}
          <p className="text-xs text-gray-400">At least {MIN_PASSWORD_LENGTH} characters.</p>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-pedi-500 to-pedi-600 text-white py-3 px-4 rounded-xl font-semibold text-sm shadow-lg shadow-pedi-500/25 disabled:opacity-40"
          >
            {saving ? 'Saving…' : 'Save new password'}
          </button>
          <div className="text-center">
            <button type="button" onClick={onCancel} className="text-xs font-medium text-gray-500 hover:underline">
              Cancel and sign out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
