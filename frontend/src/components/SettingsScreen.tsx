import { DEFAULT_CUSTOM_AUCTION_RULES } from '@shared';
import { CheckCircle2, RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import { API_BASE_URL } from '../lib/api';
import { isSupabaseConfigured } from '../lib/supabase';

interface UserPreferences {
  soundEffects: boolean;
  animations: boolean;
  defaultReconnectSeconds: number;
  defaultBidTimerSeconds: number;
}

const PREFS_KEY = 'ipl_ultimate_preferences_v1';

const DEFAULT_PREFS: UserPreferences = {
  soundEffects: true,
  animations: true,
  defaultReconnectSeconds: DEFAULT_CUSTOM_AUCTION_RULES.reconnectTimeoutSeconds,
  defaultBidTimerSeconds: DEFAULT_CUSTOM_AUCTION_RULES.bidTimerSeconds,
};

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<UserPreferences>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function SettingsScreen() {
  const [prefs, setPrefs] = useState<UserPreferences>(loadPreferences);
  const [savedNotice, setSavedNotice] = useState(false);

  function handleSave() {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  }

  function handleReset() {
    setPrefs(DEFAULT_PREFS);
    localStorage.setItem(PREFS_KEY, JSON.stringify(DEFAULT_PREFS));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-white">Settings</h1>
      <p className="mt-1.5 text-sm text-slate-400">
        Customize local preferences and check whether backend/Supabase connections are configured.
      </p>

      <div className="mt-6 stadium-card p-6">
        <h2 className="font-display text-lg font-bold text-white">Connection Status</h2>
        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-stadium-950/60 px-4 py-3">
            <span className="text-slate-300">Supabase Auth &amp; Database</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isSupabaseConfigured
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {isSupabaseConfigured ? 'Configured' : 'Local Preview (Not Linked)'}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-stadium-950/60 px-4 py-3">
            <span className="text-slate-300">Multiplayer Socket.IO Server</span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              {API_BASE_URL}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-stadium-950/60 px-4 py-3">
            <span className="text-slate-300">Godot 4 3D Match Engine</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
              Built in Phase 11–13
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 stadium-card p-6">
        <h2 className="font-display text-lg font-bold text-white">Gameplay Defaults</h2>
        <div className="mt-5 space-y-5">
          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-white">Auction Sound Effects</div>
              <div className="text-xs text-slate-400">
                Play hammer, bid beep, and sold chimes (used starting Phase 6).
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefs.soundEffects}
              onChange={(e) => setPrefs({ ...prefs, soundEffects: e.target.checked })}
              className="h-5 w-5 accent-amber-400"
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-white">Smooth UI Animations</div>
              <div className="text-xs text-slate-400">
                Disable if playing on an older phone or low-power laptop.
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefs.animations}
              onChange={(e) => setPrefs({ ...prefs, animations: e.target.checked })}
              className="h-5 w-5 accent-amber-400"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-white">Default Bid Timer (seconds)</span>
              <span className="font-bold text-gold-400">{prefs.defaultBidTimerSeconds}s</span>
            </div>
            <input
              type="range"
              min={5}
              max={45}
              value={prefs.defaultBidTimerSeconds}
              onChange={(e) =>
                setPrefs({ ...prefs, defaultBidTimerSeconds: Number(e.target.value) })
              }
              className="mt-2 w-full accent-amber-400"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-white">
                Default Reconnect Timer Before AI Takeover
              </span>
              <span className="font-bold text-gold-400">{prefs.defaultReconnectSeconds}s</span>
            </div>
            <input
              type="range"
              min={15}
              max={180}
              step={15}
              value={prefs.defaultReconnectSeconds}
              onChange={(e) =>
                setPrefs({ ...prefs, defaultReconnectSeconds: Number(e.target.value) })
              }
              className="mt-2 w-full accent-amber-400"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-stadium-950 transition hover:brightness-110"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Defaults
          </button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Saved locally
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
