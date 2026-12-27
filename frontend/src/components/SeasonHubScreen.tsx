import {
  FRANCHISES,
  type MatchSimulationResult,
  type TournamentSnapshot,
} from '@shared';
import { Award, Flame, Play, Shield, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import { API_BASE_URL } from '../lib/api';
import { FranchiseCrest } from './FranchiseCrest';

function oversText(legalBalls: number): string {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

export function SeasonHubScreen() {
  const [format, setFormat] = useState<'single_round_robin' | 'double_round_robin'>(
    'single_round_robin'
  );
  const [overs, setOvers] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tournament, setTournament] = useState<TournamentSnapshot | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<MatchSimulationResult | null>(null);

  async function handleSimulate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/tournament/demo-simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, oversPerInnings: overs }),
      });
      const data = (await res.json()) as {
        tournament?: TournamentSnapshot;
        error?: { message: string };
      };
      if (!res.ok || !data.tournament) {
        throw new Error(data.error?.message ?? 'Could not run season simulation.');
      }
      setTournament(data.tournament);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (Make sure backend server is running on ${API_BASE_URL}.)`
          : 'Backend server is not reachable.'
      );
    } finally {
      setLoading(false);
    }
  }

  const championFranchise = tournament?.champion
    ? FRANCHISES.find((f) => f.code === tournament.champion)
    : null;
  const playoffs = tournament?.fixtures.filter((f) => f.stage !== 'league') ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gold-300">
            <Trophy className="h-3.5 w-3.5" />
            Phases 8–10 Live Simulation
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Tournament &amp; Ball-by-Ball Match Engine
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Simulates all 10 franchises using balanced AI Playing XIs, league fixtures, accurate
            Net Run Rate, Orange/Purple Caps, MVP, Qualifier 1, Eliminator, Qualifier 2 &amp; Final.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={format}
            onChange={(e) =>
              setFormat(e.target.value as 'single_round_robin' | 'double_round_robin')
            }
            className="rounded-xl border border-white/15 bg-stadium-900 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="single_round_robin">Single Round-Robin (45 + 4)</option>
            <option value="double_round_robin">Double Round-Robin (90 + 4)</option>
          </select>
          <select
            value={overs}
            onChange={(e) => setOvers(Number(e.target.value))}
            className="rounded-xl border border-white/15 bg-stadium-900 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value={1}>1 Over (Prototype)</option>
            <option value={5}>5 Overs (Quick)</option>
            <option value={20}>20 Overs (Full T20)</option>
          </select>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleSimulate()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-stadium-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            {loading ? 'Simulating...' : 'Simulate Full Season'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {!tournament ? (
        <div className="mt-8 stadium-card p-10 text-center">
          <Trophy className="mx-auto h-12 w-12 text-gold-400/70" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            Ready to Run a Complete 10-Team Season
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
            Click <strong>Simulate Full Season</strong> to auto-pick legal Playing XIs for all 10
            franchises from the real starter database and simulate every single delivery through the
            Final.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Champion + Award Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="stadium-card border-gold-500/40 bg-gradient-to-br from-amber-500/15 to-stadium-900 p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gold-300">
                <span>Champion</span>
                <Trophy className="h-4 w-4" />
              </div>
              {championFranchise && (
                <div className="mt-3 flex items-center gap-3">
                  <FranchiseCrest franchise={championFranchise} size="md" />
                  <div>
                    <div className="font-display text-lg font-bold text-white">
                      {championFranchise.name}
                    </div>
                    <div className="text-xs text-slate-300">{championFranchise.code}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="stadium-card p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-400">
                <span>Orange Cap</span>
                <Flame className="h-4 w-4" />
              </div>
              <div className="mt-3 font-display text-xl font-bold text-white">
                {tournament.orangeCap?.name ?? '—'}
              </div>
              <div className="mt-0.5 text-sm text-amber-300">
                {tournament.orangeCap?.runs ?? 0} runs ({tournament.orangeCap?.teamCode})
              </div>
            </div>

            <div className="stadium-card p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-purple-300">
                <span>Purple Cap</span>
                <Shield className="h-4 w-4" />
              </div>
              <div className="mt-3 font-display text-xl font-bold text-white">
                {tournament.purpleCap?.name ?? '—'}
              </div>
              <div className="mt-0.5 text-sm text-purple-300">
                {tournament.purpleCap?.wickets ?? 0} wickets ({tournament.purpleCap?.teamCode})
              </div>
            </div>

            <div className="stadium-card p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-300">
                <span>Most Valuable Player</span>
                <Award className="h-4 w-4" />
              </div>
              <div className="mt-3 font-display text-xl font-bold text-white">
                {tournament.mvp?.name ?? '—'}
              </div>
              <div className="mt-0.5 text-sm text-emerald-300">
                {tournament.mvp?.mvpPoints ?? 0} pts ({tournament.mvp?.teamCode})
              </div>
            </div>
          </div>

          {/* Points Table */}
          <div className="stadium-card overflow-x-auto p-5">
            <h2 className="font-display text-lg font-bold text-white">Points Table</h2>
            <table className="mt-4 w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-2.5 pr-3">Pos</th>
                  <th className="py-2.5 pr-3">Team</th>
                  <th className="py-2.5 px-2 text-center">P</th>
                  <th className="py-2.5 px-2 text-center">W</th>
                  <th className="py-2.5 px-2 text-center">L</th>
                  <th className="py-2.5 px-2 text-center">T</th>
                  <th className="py-2.5 px-2 text-center">Pts</th>
                  <th className="py-2.5 pl-2 text-right">NRR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {tournament.pointsTable.map((row, idx) => {
                  const f = FRANCHISES.find((x) => x.code === row.teamCode)!;
                  const qualified = idx < 4;
                  return (
                    <tr key={row.teamCode} className={qualified ? 'bg-emerald-500/[0.04]' : ''}>
                      <td className="py-2.5 pr-3 font-bold text-slate-300">
                        {idx + 1}
                        {qualified && (
                          <span className="ml-1.5 rounded bg-emerald-500/20 px-1 py-0.5 text-[10px] text-emerald-300">
                            Q
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <FranchiseCrest franchise={f} size="sm" />
                          <span className="font-semibold text-white">{f.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center text-slate-300">{row.played}</td>
                      <td className="py-2.5 px-2 text-center text-emerald-300">{row.won}</td>
                      <td className="py-2.5 px-2 text-center text-rose-300">{row.lost}</td>
                      <td className="py-2.5 px-2 text-center text-slate-400">{row.tied}</td>
                      <td className="py-2.5 px-2 text-center font-bold text-gold-300">
                        {row.points}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono text-xs text-slate-200">
                        {row.netRunRate >= 0 ? `+${row.netRunRate.toFixed(3)}` : row.netRunRate.toFixed(3)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Playoff Bracket */}
          <div className="stadium-card p-5">
            <h2 className="font-display text-lg font-bold text-white">
              Playoffs (Click any match for ball-by-ball scorecard)
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {playoffs.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => m.result && setSelectedMatch(m.result)}
                  className="rounded-xl border border-white/10 bg-stadium-950/70 p-4 text-left transition hover:border-gold-400/50"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-gold-300">
                    {m.stage.replace('_', ' ')}
                  </div>
                  <div className="mt-2 font-display text-base font-bold text-white">
                    {m.homeTeam} vs {m.awayTeam}
                  </div>
                  {m.result && (
                    <>
                      <div className="mt-1.5 text-xs text-slate-300">
                        {m.result.innings1.battingTeam} {m.result.innings1.totalRuns}/
                        {m.result.innings1.wickets} ({oversText(m.result.innings1.legalBalls)})
                      </div>
                      <div className="text-xs text-slate-300">
                        {m.result.innings2.battingTeam} {m.result.innings2.totalRuns}/
                        {m.result.innings2.wickets} ({oversText(m.result.innings2.legalBalls)})
                      </div>
                      <div className="mt-2 text-xs font-semibold text-emerald-300">
                        {m.result.resultSummary}
                      </div>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedMatch.teamA} vs ${selectedMatch.teamB} scorecard`}
        >
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-stadium-900 p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedMatch(null)}
              className="absolute right-4 top-4 rounded-xl border border-white/10 p-2 text-slate-400 hover:text-white"
              aria-label="Close scorecard"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-xs font-bold uppercase tracking-wider text-gold-300">
              {selectedMatch.stage.replace('_', ' ')} &middot; {selectedMatch.oversPerInnings} Overs
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              {selectedMatch.teamA} vs {selectedMatch.teamB}
            </h2>
            <p className="mt-1 text-sm font-semibold text-emerald-300">
              {selectedMatch.resultSummary}
            </p>

            {[selectedMatch.innings1, selectedMatch.innings2].map((inn) => (
              <div
                key={inn.inningsNumber}
                className="mt-5 rounded-2xl border border-white/10 bg-stadium-950/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-white">
                    {inn.battingTeam} Innings
                  </h3>
                  <span className="font-display text-lg font-bold text-gold-300">
                    {inn.totalRuns}/{inn.wickets} ({oversText(inn.legalBalls)} ov)
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Extras: {inn.extras.total} (wd {inn.extras.wides}, nb {inn.extras.noBalls}, b{' '}
                  {inn.extras.byes}, lb {inn.extras.legByes})
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {inn.battingCard
                    .filter((b) => b.balls > 0 || b.out)
                    .map((b) => (
                      <div
                        key={b.externalRef}
                        className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5 text-xs"
                      >
                        <span className="truncate text-slate-200">{b.name}</span>
                        <span className="ml-2 shrink-0 font-bold text-white">
                          {b.runs} ({b.balls})
                        </span>
                      </div>
                    ))}
                </div>

                {inn.bowlingCard.length > 0 && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Bowling Figures (O &middot; R &middot; W)
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {inn.bowlingCard.map((bw) => (
                        <div
                          key={bw.externalRef}
                          className="flex justify-between rounded-lg bg-sky-500/[0.06] px-3 py-1.5 text-xs"
                        >
                          <span className="truncate text-slate-200">{bw.name}</span>
                          <span className="ml-2 shrink-0 font-mono text-sky-300">
                            {oversText(bw.legalBalls)}-{bw.runsConceded}-{bw.wickets}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {inn.deliveries.length > 0 && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Recent Ball-by-Ball Commentary
                    </div>
                    <div className="max-h-36 space-y-1 overflow-y-auto pr-1 text-[11px] text-slate-300">
                      {inn.deliveries.slice(-8).reverse().map((d) => (
                        <div key={d.sequenceNo} className="rounded bg-white/[0.02] px-2.5 py-1">
                          <span className="mr-2 font-mono text-gold-300">
                            {d.overNumber}.{d.ballInOver}
                          </span>
                          {d.commentary}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
