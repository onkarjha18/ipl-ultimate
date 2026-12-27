import { DEFAULT_CUSTOM_AUCTION_RULES, type RoomSnapshot } from '@shared';
import { ArrowLeft, KeyRound, Lock, PlusCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { createRoomApi } from '../lib/api';

interface CreateRoomScreenProps {
  onBack: () => void;
  onRoomCreated: (room: RoomSnapshot) => void;
}

export function CreateRoomScreen({ onBack, onRoomCreated }: CreateRoomScreenProps) {
  const { user } = useAuth();
  const [name, setName] = useState('Friends Mega Auction');
  const [seasonLabel, setSeasonLabel] = useState('2027 Custom');
  const [customRoomCode, setCustomRoomCode] = useState('');
  const [password, setPassword] = useState('');
  const [startingPurseCr, setStartingPurseCr] = useState(
    DEFAULT_CUSTOM_AUCTION_RULES.startingPurseLakhs / 100
  );
  const [reconnectSeconds, setReconnectSeconds] = useState(
    DEFAULT_CUSTOM_AUCTION_RULES.reconnectTimeoutSeconds
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setError(null);
    setSubmitting(true);

    try {
      const room = await createRoomApi(user, {
        name: name.trim(),
        seasonLabel: seasonLabel.trim(),
        customRoomCode: customRoomCode.trim() || undefined,
        password: password.trim() || undefined,
        rules: {
          startingPurseLakhs: Math.round(startingPurseCr * 100),
          reconnectTimeoutSeconds: reconnectSeconds,
        },
      });
      onRoomCreated(room);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the multiplayer server. Make sure the backend is running.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      <div className="stadium-card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
            <PlusCircle className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Create Private Room</h1>
            <p className="text-sm text-slate-400">
              Always 10 franchises: you + friends (up to 10 humans), rest controlled by AI.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
              Room Name
            </span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-stadium-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-500/60"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                Season Pool
              </span>
              <select
                value={seasonLabel}
                onChange={(e) => setSeasonLabel(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-stadium-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-500/60"
              >
                <option value="2025 Season">2025 Season</option>
                <option value="2026 Season">2026 Season</option>
                <option value="2027 Custom">2027 Custom Season</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                Custom Room Code (Optional)
              </span>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  maxLength={12}
                  value={customRoomCode}
                  onChange={(e) => setCustomRoomCode(e.target.value.toUpperCase())}
                  placeholder="Auto (e.g. IPL7K2Q)"
                  className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm uppercase text-white placeholder-slate-500 outline-none focus:border-gold-500/60"
                />
              </div>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
              Room Password (Optional extra lock)
            </span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to allow anyone with the room code"
                className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-gold-500/60"
              />
            </div>
          </label>

          <div className="grid gap-4 rounded-xl border border-white/10 bg-stadium-950/60 p-4 sm:grid-cols-2">
            <label className="block">
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span>Starting Purse</span>
                <span className="text-gold-400">Rs {startingPurseCr} Cr</span>
              </div>
              <input
                type="range"
                min={60}
                max={200}
                step={5}
                value={startingPurseCr}
                onChange={(e) => setStartingPurseCr(Number(e.target.value))}
                className="mt-2 w-full accent-amber-400"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span>Reconnect Timer</span>
                <span className="text-gold-400">{reconnectSeconds}s</span>
              </div>
              <input
                type="range"
                min={15}
                max={180}
                step={15}
                value={reconnectSeconds}
                onChange={(e) => setReconnectSeconds(Number(e.target.value))}
                className="mt-2 w-full accent-amber-400"
              />
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 py-3 text-sm font-bold text-stadium-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? 'Creating Room...' : 'Create Private Room'}
          </button>
        </form>
      </div>
    </div>
  );
}
