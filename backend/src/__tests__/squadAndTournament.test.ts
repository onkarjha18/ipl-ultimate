import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRANCHISES } from '@shared';
import { PlayerStore } from '../players/playerStore';
import { buildAiPlayingXI, calculateTeamStrength, validatePlayingXI } from '../squad/squadManager';
import { computeNetRunRate, generateLeagueFixtures, runCompleteTournament } from '../tournament/tournamentEngine';
import { RoomError } from '../rooms/roomStore';

const SEED_PATH = path.resolve(process.cwd(), '../database/seeds/starter_players.json');

describe('Squad Management & Tournament Engine (Phases 8 & 9)', () => {
  it('builds legal AI Playing XIs and enforces overseas/WK/captain rules', () => {
    const store = new PlayerStore(SEED_PATH);
    const all = store.getAllSeasonPlayers('season-2027');
    const indian = all.filter((p) => p.isIndian);
    const overseas = all.filter((p) => !p.isIndian);
    const squad = [...indian.slice(0, 10), ...overseas.slice(0, 5)];

    const xi = buildAiPlayingXI('RCB', squad, 4);
    expect(() => validatePlayingXI(xi, squad, 4)).not.toThrow();

    const strength = calculateTeamStrength('RCB', squad);
    expect(strength.squadCount).toBe(15);
    expect(strength.overallStrength).toBeGreaterThan(0);

    // Violate captain rule
    expect(() =>
      validatePlayingXI({ ...xi, captainExternalRef: 'NOT-IN-XI' }, squad, 4)
    ).toThrow(RoomError);
  });

  it('runs a full 10-team league + playoffs to crown a Champion with valid NRR & Caps', () => {
    const store = new PlayerStore(SEED_PATH);
    const all = store.getAllSeasonPlayers('season-2027');
    const indian = all.filter((p) => p.isIndian);
    const overseas = all.filter((p) => !p.isIndian);

    const teamXIs = FRANCHISES.map((f, idx) => {
      const squad = [
        ...indian.filter((_, i) => i % 10 === idx).slice(0, 10),
        ...overseas.filter((_, i) => i % 10 === idx).slice(0, 5),
      ];
      return buildAiPlayingXI(f.code, squad, 4);
    });

    expect(generateLeagueFixtures(FRANCHISES.map((f) => f.code), 'single_round_robin')).toHaveLength(45);
    expect(generateLeagueFixtures(FRANCHISES.map((f) => f.code), 'double_round_robin')).toHaveLength(90);

    const t = runCompleteTournament(teamXIs, 'single_round_robin', 20, 777);
    expect(t.pointsTable).toHaveLength(10);
    // 45 league matches + 4 playoff matches = 49 total
    expect(t.fixtures).toHaveLength(49);
    expect(t.champion).toBeTruthy();
    expect(t.orangeCap?.runs).toBeGreaterThan(0);
    expect(t.purpleCap?.wickets).toBeGreaterThan(0);
    expect(t.mvp?.mvpPoints).toBeGreaterThan(0);

    // Sanity check NRR helper directly
    expect(
      computeNetRunRate({
        runsScored: 180,
        ballsFaced: 120, // 20 overs = 9.00
        runsConceded: 160,
        ballsBowled: 120, // 20 overs = 8.00
      })
    ).toBe(1);
  });
});
