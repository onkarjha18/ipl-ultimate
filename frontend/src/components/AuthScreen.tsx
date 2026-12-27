import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AppView } from './Navbar';

interface AuthScreenProps {
  onNavigate: (view: AppView) => void;
}

export function AuthScreen({ onNavigate }: AuthScreenProps) {
  const { signIn, register, isSupabaseReady } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const result =
      mode === 'login'
        ? await signIn(email, password)
        : await register(displayName, email, password);

    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Something went wrong.');
      return;
    }

    onNavigate('dashboard');
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="stadium-card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-white">
          {mode === 'login' ? 'Manager Sign In' : 'Create Manager Account'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter your franchise room hub to manage teams, auctions, and seasons.
        </p>

        <div
          className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
            isSupabaseReady
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
          }`}
        >
          {isSupabaseReady ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            {isSupabaseReady ? (
              <span>Connected to Supabase Auth. Accounts are securely authenticated online.</span>
            ) : (
              <span>
                <strong>Local Preview Mode:</strong> Supabase keys are not set in{' '}
                <code className="rounded bg-black/30 px-1">frontend/.env.local</code> yet. Passwords
                are <strong>not</strong> stored locally. Add Supabase keys before online multiplayer
                in Phase 3.
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-stadium-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-stadium-800 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'register'
                ? 'bg-stadium-800 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                Manager Name
              </span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Onkar"
                  className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-gold-500/60"
                />
              </div>
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
              Email Address
            </span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-gold-500/60"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
              Password
            </span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-gold-500/60"
              />
            </div>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 py-3 text-sm font-bold text-stadium-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In to Dashboard'
                : 'Create Manager Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
