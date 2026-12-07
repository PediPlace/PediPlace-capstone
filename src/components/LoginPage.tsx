import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Sun, Moon, ArrowLeft, Heart } from 'lucide-react';
import { requestPasswordReset, signIn } from '../lib/auth';
import type { AuthUser } from '../lib/auth';

export type { AuthUser } from '../lib/auth';

const ERROR_TEXT: Record<string, string> = {
  invalid_credentials: 'Invalid email or password.',
  no_profile: 'This account is not set up for staff access. Please contact an administrator.',
  not_configured: 'Sign-in is not configured yet. Please contact an administrator.',
};

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onBack?: () => void;
  /* Shown above the form, e.g. after an expired reset link */
  notice?: string;
}

export default function LoginPage({ onLogin, darkMode, onToggleDark, onBack, notice }: LoginPageProps) {
  const [mode, setMode] = useState<'signin' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError('');
    setIsLoading(true);
    try {
      const user = await signIn(email.trim(), password);
      onLogin(user);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(ERROR_TEXT[code] ?? 'Sign-in failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pedi-50 via-white to-pedi-100 dark:bg-none dark:bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-200">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-pedi-200/40 dark:bg-pedi-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pedi-orange-100/50 dark:bg-pedi-orange-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-pedi-100/30 dark:bg-pedi-700/5 rounded-full blur-3xl pointer-events-none" />

      {/* Dark mode subtle grid */}
      <div
        className="absolute inset-0 opacity-0 dark:opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Back button */}
      {onBack && (
        <button
          onClick={onBack}
          className="absolute top-5 left-5 flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-slate-400 hover:text-pedi-600 dark:hover:text-pedi-400 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-3 py-2 rounded-xl shadow-sm transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> PediPlace assistant
        </button>
      )}

      {/* Dark mode toggle */}
      <button
        onClick={onToggleDark}
        className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 hover:text-pedi-600 dark:hover:text-pedi-400 shadow-sm transition-all"
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          {/* Logo / Icon */}
          <div className="flex justify-center mb-5">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pedi-400 to-pedi-600 flex items-center justify-center shadow-xl shadow-pedi-500/30">
                <img
                  src="/pediplace-logo.png"
                  alt="PediPlace"
                  className="h-10 w-auto object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                    (e.currentTarget.nextSibling as HTMLElement).style.display = 'flex';
                  }}
                />
                <div className="hidden items-center justify-center">
                  <Heart className="w-8 h-8 text-white" fill="white" />
                </div>
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 w-5 h-5 bg-pedi-orange-400 rounded-full border-2 border-white dark:border-slate-950 flex items-center justify-center">
                <span className="text-white text-[8px] font-bold">+</span>
              </div>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">PediPlace</h1>
          <p className="text-pedi-600 dark:text-pedi-400 mt-1 text-sm font-medium">
            Making healthcare a reality for every kid
          </p>
          <p className="text-gray-400 dark:text-slate-500 mt-0.5 text-xs">Staff Portal · UTDallas</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900/70 dark:backdrop-blur-2xl border border-pedi-100 dark:border-slate-700/40 rounded-2xl p-8 shadow-xl shadow-pedi-500/10 dark:shadow-black/60 transition-colors duration-200">
          {/* Subtle top accent bar */}
          <div className="absolute top-0 left-8 right-8 h-0.5 bg-gradient-to-r from-pedi-400 to-pedi-500 rounded-full -translate-y-px opacity-0" />

          {notice && (
            <div className="mb-5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
              {notice}
            </div>
          )}

          {mode === 'forgot' ? (
            <ForgotPassword initialEmail={email} onBack={() => setMode('signin')} />
          ) : (
          <>
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-6">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase tracking-wider mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-600 w-4 h-4" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  className="w-full bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/60 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-600 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-pedi-400 dark:focus:border-pedi-500/60 focus:ring-2 focus:ring-pedi-100 dark:focus:ring-pedi-500/15 transition-all text-sm"
                  placeholder="name@pediplace.org"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-600 w-4 h-4" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  className="w-full bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/60 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-600 pl-10 pr-12 py-3 rounded-xl focus:outline-none focus:border-pedi-400 dark:focus:border-pedi-500/60 focus:ring-2 focus:ring-pedi-100 dark:focus:ring-pedi-500/15 transition-all text-sm"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-600 hover:text-pedi-500 dark:hover:text-pedi-400 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-500/8 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 text-red-600 dark:text-red-400 text-sm">
                <span className="w-1.5 h-1.5 bg-red-500 dark:bg-red-400 rounded-full flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-gradient-to-r from-pedi-500 to-pedi-600 dark:from-pedi-500 dark:to-pedi-700 hover:from-pedi-400 hover:to-pedi-600 dark:hover:from-pedi-400 dark:hover:to-pedi-600 text-white py-3 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-pedi-500/25 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Access Portal</span>
                  <span className="opacity-70 text-base">→</span>
                </>
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => { setMode('forgot'); setError(''); }}
                className="text-xs font-medium text-pedi-600 dark:text-pedi-400 hover:underline"
              >
                Forgot password?
              </button>
            </div>
          </form>
          </>
          )}
        </div>

        {/* Mission tagline */}
        <div className="mt-5 text-center space-y-1">
          <p className="text-xs text-gray-400 dark:text-slate-600">
            Restricted access — UTDallas Healthcare Team only
          </p>
          <p className="text-xs text-pedi-500/70 dark:text-pedi-700 italic">
            "Care at Every Milestone"
          </p>
        </div>
      </div>
    </div>
  );
}

/* Asks for the email and sends a reset link. Same message whether or not the account
   exists, so this page can't be used to find out who has a staff account. */
function ForgotPassword({ initialEmail, onBack }: { initialEmail: string; onBack: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'rate_limited'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await requestPasswordReset(email.trim());
      setStatus('sent');
    } catch (err) {
      setStatus(err instanceof Error && err.message === 'rate_limited' ? 'rate_limited' : 'error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="space-y-4">
        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">Check your email</p>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          If a staff account exists for <span className="font-medium text-gray-800 dark:text-slate-200">{email.trim()}</span>,
          we've sent a link to set a new password. It can be used once and expires after an hour. Check your spam folder too.
        </p>
        <button type="button" onClick={onBack} className="text-sm font-medium text-pedi-600 dark:text-pedi-400 hover:underline">
          ← Back to sign in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">Reset your password</p>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
          Enter your staff email and we'll send you a link to set a new password.
        </p>
      </div>
      <div>
        <label htmlFor="reset-email" className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase tracking-wider mb-2">
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-600 w-4 h-4" />
          <input
            id="reset-email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
            className="w-full bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/60 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-600 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-pedi-400 dark:focus:border-pedi-500/60 focus:ring-2 focus:ring-pedi-100 dark:focus:ring-pedi-500/15 transition-all text-sm"
            placeholder="name@pediplace.org"
            required
            autoComplete="email"
          />
        </div>
      </div>
      {(status === 'error' || status === 'rate_limited') && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {status === 'rate_limited'
            ? 'Too many reset emails were requested. Please wait an hour and try again, or ask an admin.'
            : "Couldn't send the email. Please try again, or ask an admin to reset your password."}
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full bg-gradient-to-r from-pedi-500 to-pedi-600 text-white py-3 px-4 rounded-xl font-semibold text-sm shadow-lg shadow-pedi-500/25 disabled:opacity-40"
      >
        {status === 'sending' ? 'Sending…' : 'Send reset link'}
      </button>
      <div className="text-center">
        <button type="button" onClick={onBack} className="text-xs font-medium text-pedi-600 dark:text-pedi-400 hover:underline">
          ← Back to sign in
        </button>
      </div>
    </form>
  );
}
