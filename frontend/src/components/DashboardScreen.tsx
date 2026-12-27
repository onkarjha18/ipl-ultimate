import { AUCTION_SET_LABELS, DEFAULT_CUSTOM_AUCTION_RULES, TOTAL_FRANCHISES } from '@shared';
import {
  ArrowRight,
  Database,
  Gamepad2,
  LogIn,
  PlusCircle,
  Settings,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AppView } from './Navbar';

interface DashboardScreenProps {
  onNavigate: (view: AppView) => void;
}

const UPCOMING_MODULES = [
  {
    phase: 'Phase 11–13',
    icon: Gamepad2,
    title: 'Godot 4 3D Cricket Game',
    desc: '1-over prototype scaling to full T20 and multiplayer 3D matches.',
  },
];

export function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const { user } = useAuth();
  const purseCrore = (DEFAULT_CUSTOM_AUCTION_RULES.startingPurseLakhs / 100).toFixed(0);
  const auctionSetCount = Object.keys(AUCTION_SET_LABELS).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            Franchise Manager Hub
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Welcome back, {user?.displayName ?? 'Manager'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Account mode:{' '}
            <strong className="text-slate-200">
              {user?.authMode === 'supabase' ? 'Supabase Verified' : 'Local Preview Mode'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('create_room')}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-4 py-2.5 text-sm font-bold text-stadium-950 transition hover:brightness-110"
          >
            <PlusCircle className="h-4 w-4" />
            Create Private Room
          </button>
          <button
            type="button"
            onClick={() => onNavigate('join_room')}
            className="flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            <LogIn className="h-4 w-4" />
            Join Room
          </button>
          <button
            type="button"
            onClick={() => onNavigate('players')}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <Database className="h-4 w-4" />
            Player Database
          </button>
          <button
            type="button"
            onClick={() => onNavigate('season')}
            className="flex items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/15 px-4 py-2.5 text-sm font-semibold text-purple-200 transition hover:bg-purple-500/25"
          >
            <Trophy className="h-4 w-4" />
            Tournament Sim
          </button>
          <button
            type="button"
            onClick={() => onNavigate('franchises')}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            10 Franchises
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>
      </div>

      <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="stadium-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Franchises Per Room
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{TOTAL_FRANCHISES}</div>
          <div className="mt-1 text-xs text-slate-400">1–10 Humans + remaining AI</div>
        </div>
        <div className="stadium-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Default Starting Purse
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-gold-400">Rs {purseCrore} Cr</div>
          <div className="mt-1 text-xs text-slate-400">Custom rule preset (configurable)</div>
        </div>
        <div className="stadium-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Squad Limit / Overseas
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">
            {DEFAULT_CUSTOM_AUCTION_RULES.maxSquadSize} /{' '}
            {DEFAULT_CUSTOM_AUCTION_RULES.maxOverseasSquad}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Min {DEFAULT_CUSTOM_AUCTION_RULES.minSquadSize} players &middot; Max{' '}
            {DEFAULT_CUSTOM_AUCTION_RULES.maxOverseasPlayingXI} overseas in XI
          </div>
        </div>
        <div className="stadium-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Auction Categories
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{auctionSetCount}</div>
          <div className="mt-1 text-xs text-slate-400">Capped, uncapped &amp; emerging sets</div>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">Upcoming Game Modules</h2>
          <span className="text-xs text-slate-400">Unlocked step-by-step per roadmap</span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="stadium-card flex flex-col justify-between p-5 opacity-90"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-slate-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                      {mod.phase}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">{mod.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{mod.desc}</p>
                </div>
                <div className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Scheduled in roadmap (not yet active)
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
