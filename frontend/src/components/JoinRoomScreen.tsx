import type { RoomSnapshot } from '@shared';
import { ArrowLeft, KeyRound, Lock, LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { joinRoomApi } from '../lib/api';

interface JoinRoomScreenProps {
  onBack: () => void;
  onRoomJoined: (room: RoomSnapshot) => void;
}

export function JoinRoomScreen({ onBack, onRoomJoined }: JoinRoomScreenProps) {
  const { user } = useAuth();
  const [roomCode, setRoomCode] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setError(null);
    setSubmitting(true);

    try {
      const room = await joinRoomApi(user, {
        roomCode: roomCode.trim().toUpperCase(),
        password: password.trim() || undefined,
      });
      onRoomJoined(room);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not join room. Check the room code and make sure the backend is running.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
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
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <LogIn className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Join Private Room</h1>
            <p className="text-sm text-slate-400">Enter the code shared by your room host.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
              Room Code
            </span>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                minLength={4}
                maxLength={12}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="e.g. IPL2027"
                className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm font-bold uppercase tracking-widest text-white placeholder-slate-500 outline-none focus:border-sky-400/60"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
              Password (If required)
            </span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank if none"
                className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400/60"
              />
            </div>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 py-3 text-sm font-bold text-stadium-950 shadow-lg transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? 'Joining...' : 'Join Lobby'}
          </button>
        </form>
      </div>
    </div>
  );
}
