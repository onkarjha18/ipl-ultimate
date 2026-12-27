import { FRANCHISES, TOTAL_FRANCHISES, getAiTeamCount } from '@shared';
import { Bot, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { FranchiseCrest } from './FranchiseCrest';

export function FranchisesScreen() {
  const [humanCount, setHumanCount] = useState(3);
  const aiCount = getAiTeamCount(humanCount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">All 10 Franchises</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            The number of participating teams is always exactly <strong>{TOTAL_FRANCHISES}</strong>.
            Human managers pick first during Phase 4 room selection; every unselected franchise is
            automatically assigned to an intelligent AI manager once the host locks ownership.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
          Original placeholder artwork &middot; Not official logos
        </span>
      </div>

      <section className="mt-6 stadium-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Interactive Human vs AI Simulator
            </h2>
            <p className="text-sm text-slate-400">
              Slide to preview how the {TOTAL_FRANCHISES} teams split between friends and AI.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-emerald-300">
              <UserCheck className="h-4 w-4" />
              {humanCount} Human{humanCount === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/15 px-3 py-1.5 text-sky-300">
              <Bot className="h-4 w-4" />
              {aiCount} AI
            </span>
          </div>
        </div>

        <input
          type="range"
          min={1}
          max={TOTAL_FRANCHISES}
          value={humanCount}
          onChange={(e) => setHumanCount(Number(e.target.value))}
          className="mt-5 w-full accent-amber-400"
          aria-label="Number of human managers"
        />
        <div className="mt-1 flex justify-between text-[11px] text-slate-500">
          <span>1 Human (9 AI)</span>
          <span>5 Humans (5 AI)</span>
          <span>10 Humans (0 AI)</span>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {FRANCHISES.map((team, idx) => {
          const isHumanSlot = idx < humanCount;
          return (
            <div
              key={team.code}
              className="stadium-card flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-white/25"
              style={{
                borderTopWidth: '3px',
                borderTopColor: team.primaryColor,
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <FranchiseCrest franchise={team} size="md" />
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      isHumanSlot
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                        : 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30'
                    }`}
                  >
                    {isHumanSlot ? `Human ${idx + 1}` : 'AI'}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-base font-bold leading-snug text-white">
                  {team.name}
                </h3>
                <div className="mt-0.5 text-xs font-medium text-slate-400">
                  {team.homeCity} &middot; {team.code}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{team.tagline}</p>
              </div>

              <div className="mt-4 flex items-center gap-2 pt-3 border-t border-white/5">
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: team.primaryColor }}
                  title={`Primary: ${team.primaryColor}`}
                />
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: team.secondaryColor }}
                  title={`Secondary: ${team.secondaryColor}`}
                />
                <span className="ml-auto text-[10px] uppercase tracking-wider text-slate-500">
                  Placeholder
                </span>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
