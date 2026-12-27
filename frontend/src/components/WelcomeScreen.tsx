import { FRANCHISES } from '@shared';
import { ArrowRight, Bot, Gavel, Trophy, Users } from 'lucide-react';
import { FranchiseCrest } from './FranchiseCrest';
import type { AppView } from './Navbar';

interface WelcomeScreenProps {
  onNavigate: (view: AppView) => void;
}

const HIGHLIGHTS = [
  {
    icon: Users,
    title: 'Always 10 Franchises',
    desc: 'Play with 1 to 10 friends. Every remaining franchise is run by a smart AI manager.',
  },
  {
    icon: Gavel,
    title: 'Live Real-Player Auction',
    desc: 'Bid in real time across capped & uncapped Indian and overseas player sets.',
  },
  {
    icon: Bot,
    title: 'Intelligent AI & Takeover',
    desc: 'Distinct AI strategies analyze budgets, roles, and overseas limits—never random.',
  },
  {
    icon: Trophy,
    title: 'Tournament & 3D Cricket',
    desc: 'Full league, NRR, playoffs, ball-by-ball engine, and Godot 4 3D stadium roadmap.',
  },
];

export function WelcomeScreen({ onNavigate }: WelcomeScreenProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-stadium-900/70 p-7 pitch-lines sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            Phase 2 Foundation &middot; Multiplayer Franchise Game
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
            Build Your Franchise.{' '}
            <span className="bg-gradient-to-r from-gold-400 to-amber-500 bg-clip-text text-transparent">
              Win the Auction.
            </span>{' '}
            Rule the Pitch.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Not a fantasy cricket app or prediction site. IPL Ultimate is a complete multiplayer
            auction, squad-management, tournament, and 3D cricket franchise game for you and your
            friends.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-6 py-3 text-sm font-bold text-stadium-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('franchises')}
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore All 10 Franchises
            </button>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="stadium-card p-5 transition hover:border-gold-500/30">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold text-white">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="mt-10 stadium-card p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white">All 10 Franchises</h2>
            <p className="mt-1 text-sm text-slate-400">
              Original placeholder shield emblems are used until licensed branding is available.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('franchises')}
            className="text-sm font-semibold text-gold-400 hover:underline"
          >
            Test Human vs AI Split &rarr;
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10">
          {FRANCHISES.map((team) => (
            <div
              key={team.code}
              className="flex flex-col items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center transition hover:border-white/20"
            >
              <FranchiseCrest franchise={team} size="sm" />
              <span className="text-xs font-bold tracking-wide text-slate-200">{team.code}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
