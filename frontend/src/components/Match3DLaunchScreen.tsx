import { Check, Copy, Gamepad2, RefreshCw, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../lib/api';

export function Match3DLaunchScreen() {
  const [overs, setOvers] = useState(1);
  const [pitch, setPitch] = useState<'balanced' | 'flat' | 'pace' | 'spin'>('balanced');
  const [bundleJson, setBundleJson] = useState<string>('');
  const [status, setStatus] = useState<'loading' | 'live' | 'offline'>('loading');
  const [copied, setCopied] = useState(false);

  async function loadBundle() {
    setStatus('loading');
    const canTryBackend =
      Boolean(import.meta.env.VITE_API_URL?.trim() && !import.meta.env.VITE_API_URL.includes('localhost')) ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!canTryBackend) {
      setBundleJson(
        JSON.stringify(
          {
            matchId: 'offline-prototype-1over',
            mode: 'manual_3d',
            oversPerInnings: overs,
            venue: { name: 'Original Floodlit Stadium', pitchType: pitch },
            teams: {
              home: { code: 'CSK', name: 'Chennai Super Kings', primaryColor: '#F9CD05' },
              away: { code: 'MI', name: 'Mumbai Indians', primaryColor: '#004BA0' },
            },
          },
          null,
          2
        )
      );
      setStatus('offline');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/matches/demo/godot-bundle?overs=${overs}&pitch=${pitch}`);
      if (!res.ok) throw new Error('Backend unavailable');
      const data = await res.json();
      setBundleJson(JSON.stringify(data, null, 2));
      setStatus('live');
    } catch {
      setBundleJson(
        JSON.stringify(
          {
            matchId: 'offline-prototype-1over',
            mode: 'manual_3d',
            oversPerInnings: overs,
            venue: { name: 'Original Floodlit Stadium', pitchType: pitch },
            teams: {
              home: { code: 'CSK', name: 'Chennai Super Kings', primaryColor: '#F9CD05' },
              away: { code: 'MI', name: 'Mumbai Indians', primaryColor: '#004BA0' },
            },
          },
          null,
          2
        )
      );
      setStatus('offline');
    }
  }

  useEffect(() => {
    void loadBundle();
  }, [overs, pitch]);

  function handleCopy() {
    void navigator.clipboard.writeText('godot --path "./godot-game"');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gold-300">
            <Gamepad2 className="h-3.5 w-3.5" />
            Phases 11–14 &middot; Godot 4 + Blender
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            3D Cricket Match Launcher
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Connects your auctioned Playing XIs directly to the Godot 4 3D stadium project in{' '}
            <code className="text-slate-200">godot-game/</code> via JSON bundle &amp; WebSocket sync.
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            status === 'live'
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-amber-500/15 text-amber-300'
          }`}
        >
          {status === 'live' ? 'Live Backend Bundle' : 'Offline Prototype Preview'}
        </span>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="stadium-card space-y-4 p-5">
          <h2 className="font-display text-lg font-bold text-white">Match Configuration</h2>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase text-slate-400">
              Match Format
            </span>
            <select
              value={overs}
              onChange={(e) => setOvers(Number(e.target.value))}
              className="w-full rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-white"
            >
              <option value={1}>1 Over (Prototype)</option>
              <option value={5}>5 Overs (Quick Match)</option>
              <option value={20}>20 Overs (Full T20)</option>
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase text-slate-400">
              Pitch Conditions
            </span>
            <select
              value={pitch}
              onChange={(e) => setPitch(e.target.value as typeof pitch)}
              className="w-full rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-white"
            >
              <option value="balanced">Balanced</option>
              <option value="flat">Flat Batting Track</option>
              <option value="pace">Pace &amp; Bounce</option>
              <option value="spin">Spin Friendly</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => void loadBundle()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Match Bundle
          </button>

          <div className="border-t border-white/10 pt-4 text-xs text-slate-300">
            <div className="font-semibold text-white">Launch Command (Godot 4.3+)</div>
            <div className="mt-2 flex items-center justify-between rounded-xl bg-black/50 px-3 py-2 font-mono text-[11px] text-gold-300">
              <span>godot --path &quot;./godot-game&quot;</span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy Godot launch command"
                title="Copy launch command"
                className="text-slate-300 hover:text-white"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Native Android APK export instructions live in{' '}
              <code>godot-game/ANDROID_EXPORT.md</code>.
            </span>
          </div>
        </div>

        <div className="stadium-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Live `godot-bundle` JSON</h2>
            <span className="text-[11px] text-slate-400">Shared contract: Web &harr; Godot 4</span>
          </div>
          <pre className="mt-3 max-h-[420px] overflow-auto rounded-xl border border-white/10 bg-stadium-950 p-4 font-mono text-[11px] leading-relaxed text-emerald-200">
            {bundleJson}
          </pre>
        </div>
      </div>
    </div>
  );
}
