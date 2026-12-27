import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRANCHISES } from '@shared';
import { PlayerStore } from '../players/playerStore';
import { simulateCricketMatch } from '../match/cricketEngine';
import { buildAiPlayingXI } from '../squad/squadManager';

const SEED_PATH = path.resolve(process.cwd(), '../database/seeds/starter_players.json');

describe('CricketEngine (Phase 10)', () => {
  it('simulates 1-over, 5-over, and 20-over matches with exact accounting', () => {
    const store = new PlayerStore(SEED_PATH);
    const all = store.getAllSeasonPlayers('season-2027');
    const indian = all.filter((p) => p.isIndian);
    const overseas = all.filter((p) => !p.isIndian);

    const xiA = buildAiPlayingXI(
      FRANCHISES[0].code,
      [...indian.slice(0, 10), ...overseas.slice(0, 5)],
      4
    );
    const xiB = buildAiPlayingXI(
      FRANCHISES[1].code,
      [...indian.slice(10, 20), ...overseas.slice(5, 10)],
      4
    );

    for (const overs of [1, 5, 20]) {
      const res = simulateCricketMatch(xiA, xiB, { oversPerInnings: overs, seed: 12345 + overs });

      for (const inn of [res.innings1, res.innings2]) {
        const batRunsSum = inn.battingCard.reduce((acc, b) => acc + b.runs, 0);
        expect(batRunsSum + inn.extras.total).toBe(inn.totalRuns);
        expect(inn.wickets).toBeLessThanOrEqual(10);
        expect(inn.legalBalls).toBeLessThanOrEqual(overs * 6);
        expect(inn.deliveries.length).toBeGreaterThanOrEqual(inn.legalBalls);

        const countedLegal = inn.deliveries.filter((d) => d.isLegal).length;
        expect(countedLegal).toBe(inn.legalBalls);
      }

      if (!res.isTie) {
        expect(res.winner === xiA.teamCode || res.winner === xiB.teamCode).toBe(true);
      }
    }
  });

  it('produces reproducible results when given the same seed', () => {
    const store = new PlayerStore(SEED_PATH);
    const all = store.getAllSeasonPlayers('season-2027');
    const xiA = buildAiPlayingXI('CSK', all.slice(0, 15), 4);
    const xiB = buildAiPlayingXI('MI', all.slice(15, 30), 4);

    const m1 = simulateCricketMatch(xiA, xiB, { oversPerInnings: 5, seed: 999 });
    const m2 = simulateCricketMatch(xiA, xiB, { oversPerInnings: 5, seed: 999 });

    expect(m1.innings1.totalRuns).toBe(m2.innings1.totalRuns);
    expect(m1.innings2.totalRuns).toBe(m2.innings2.totalRuns);
    expect(m1.winner).toBe(m2.winner);
  });
});
