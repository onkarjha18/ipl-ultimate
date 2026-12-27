import crypto from 'node:crypto';
import type {
  FranchiseCode,
  MatchSimulationResult,
  PlayerTournamentStat,
  PlayingXIConfig,
  PointsTableRow,
  TournamentFixture,
  TournamentSnapshot,
} from '@shared';
import { simulateCricketMatch } from '../match/cricketEngine';

export function computeNetRunRate(row: {
  runsScored: number;
  ballsFaced: number;
  runsConceded: number;
  ballsBowled: number;
}): number {
  const oversFaced = row.ballsFaced / 6;
  const oversBowled = row.ballsBowled / 6;
  if (oversFaced === 0 || oversBowled === 0) return 0;
  return Number((row.runsScored / oversFaced - row.runsConceded / oversBowled).toFixed(4));
}

export function generateLeagueFixtures(
  teamCodes: readonly FranchiseCode[],
  format: 'single_round_robin' | 'double_round_robin' = 'single_round_robin'
): TournamentFixture[] {
  const fixtures: TournamentFixture[] = [];
  let matchNumber = 1;

  for (let i = 0; i < teamCodes.length; i += 1) {
    for (let j = i + 1; j < teamCodes.length; j += 1) {
      fixtures.push({
        id: crypto.randomUUID(),
        matchNumber: matchNumber++,
        stage: 'league',
        homeTeam: teamCodes[i],
        awayTeam: teamCodes[j],
        result: null,
      });
    }
  }

  if (format === 'double_round_robin') {
    const leg1Count = fixtures.length;
    for (let k = 0; k < leg1Count; k += 1) {
      const f = fixtures[k];
      fixtures.push({
        id: crypto.randomUUID(),
        matchNumber: matchNumber++,
        stage: 'league',
        homeTeam: f.awayTeam,
        awayTeam: f.homeTeam,
        result: null,
      });
    }
  }

  return fixtures;
}

export function runCompleteTournament(
  teamXIs: readonly PlayingXIConfig[],
  format: 'single_round_robin' | 'double_round_robin' = 'single_round_robin',
  oversPerInnings = 20,
  baseSeed = 42
): TournamentSnapshot {
  const xiMap = new Map<FranchiseCode, PlayingXIConfig>();
  const pointsMap = new Map<FranchiseCode, PointsTableRow>();
  const statsMap = new Map<string, PlayerTournamentStat>();

  for (const xi of teamXIs) {
    xiMap.set(xi.teamCode, xi);
    pointsMap.set(xi.teamCode, {
      teamCode: xi.teamCode,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      noResult: 0,
      points: 0,
      runsScored: 0,
      ballsFaced: 0,
      runsConceded: 0,
      ballsBowled: 0,
      netRunRate: 0,
    });
  }

  const recordMatchStats = (result: MatchSimulationResult, countTowardTable: boolean) => {
    const inn1 = result.innings1;
    const inn2 = result.innings2;

    if (countTowardTable) {
      const row1 = pointsMap.get(inn1.battingTeam)!;
      const row2 = pointsMap.get(inn2.battingTeam)!;
      row1.played += 1;
      row2.played += 1;

      // Standard cricket NRR rule: all-out team uses FULL allotted overs in denominator
      const effBalls1 = inn1.wickets >= 10 ? inn1.allottedBalls : inn1.legalBalls;
      const effBalls2 = inn2.wickets >= 10 ? inn2.allottedBalls : inn2.legalBalls;

      row1.runsScored += inn1.totalRuns;
      row1.ballsFaced += effBalls1;
      row1.runsConceded += inn2.totalRuns;
      row1.ballsBowled += effBalls2;

      row2.runsScored += inn2.totalRuns;
      row2.ballsFaced += effBalls2;
      row2.runsConceded += inn1.totalRuns;
      row2.ballsBowled += effBalls1;

      if (result.isTie) {
        row1.tied += 1;
        row2.tied += 1;
        row1.points += 1;
        row2.points += 1;
      } else if (result.winner === row1.teamCode) {
        row1.won += 1;
        row1.points += 2;
        row2.lost += 1;
      } else if (result.winner === row2.teamCode) {
        row2.won += 1;
        row2.points += 2;
        row1.lost += 1;
      }

      row1.netRunRate = computeNetRunRate(row1);
      row2.netRunRate = computeNetRunRate(row2);
    }

    // Aggregate batting & bowling stats for Orange Cap, Purple Cap, MVP
    for (const inn of [inn1, inn2]) {
      for (const b of inn.battingCard) {
        const key = `${inn.battingTeam}:${b.externalRef}`;
        const stat = statsMap.get(key) ?? {
          externalRef: b.externalRef,
          name: b.name,
          teamCode: inn.battingTeam,
          runs: 0,
          ballsFaced: 0,
          fours: 0,
          sixes: 0,
          wickets: 0,
          runsConceded: 0,
          ballsBowled: 0,
          mvpPoints: 0,
        };
        stat.runs += b.runs;
        stat.ballsFaced += b.balls;
        stat.fours += b.fours;
        stat.sixes += b.sixes;
        stat.mvpPoints += b.runs + b.fours * 2 + b.sixes * 3;
        statsMap.set(key, stat);
      }
      for (const bw of inn.bowlingCard) {
        const key = `${inn.bowlingTeam}:${bw.externalRef}`;
        const stat = statsMap.get(key) ?? {
          externalRef: bw.externalRef,
          name: bw.name,
          teamCode: inn.bowlingTeam,
          runs: 0,
          ballsFaced: 0,
          fours: 0,
          sixes: 0,
          wickets: 0,
          runsConceded: 0,
          ballsBowled: 0,
          mvpPoints: 0,
        };
        stat.wickets += bw.wickets;
        stat.runsConceded += bw.runsConceded;
        stat.ballsBowled += bw.legalBalls;
        stat.mvpPoints += bw.wickets * 25;
        statsMap.set(key, stat);
      }
    }
  };

  const fixtures = generateLeagueFixtures(
    teamXIs.map((t) => t.teamCode),
    format
  );

  // 1. Simulate league stage
  for (let i = 0; i < fixtures.length; i += 1) {
    const f = fixtures[i];
    const result = simulateCricketMatch(xiMap.get(f.homeTeam)!, xiMap.get(f.awayTeam)!, {
      stage: 'league',
      oversPerInnings,
      seed: baseSeed + i * 31,
    });
    f.result = result;
    recordMatchStats(result, true);
  }

  // 2. Sort standings (Points -> NRR -> Wins)
  const pointsTable = Array.from(pointsMap.values()).sort(
    (a, b) =>
      b.points - a.points ||
      b.netRunRate - a.netRunRate ||
      b.won - a.won
  );

  // 3. Playoffs (Top 4: Qualifier 1, Eliminator, Qualifier 2, Final)
  let champion: FranchiseCode | null = null;
  if (pointsTable.length >= 4) {
    const [r1, r2, r3, r4] = pointsTable;
    let nextMatchNo = fixtures.length + 1;

    const q1Res = simulateCricketMatch(xiMap.get(r1.teamCode)!, xiMap.get(r2.teamCode)!, {
      stage: 'qualifier_1',
      oversPerInnings,
      seed: baseSeed + 10001,
    });
    const q1Winner = q1Res.winner ?? r1.teamCode;
    const q1Loser = q1Winner === r1.teamCode ? r2.teamCode : r1.teamCode;
    fixtures.push({
      id: crypto.randomUUID(),
      matchNumber: nextMatchNo++,
      stage: 'qualifier_1',
      homeTeam: r1.teamCode,
      awayTeam: r2.teamCode,
      result: q1Res,
    });
    recordMatchStats(q1Res, false);

    const elimRes = simulateCricketMatch(xiMap.get(r3.teamCode)!, xiMap.get(r4.teamCode)!, {
      stage: 'eliminator',
      oversPerInnings,
      seed: baseSeed + 10002,
    });
    const elimWinner = elimRes.winner ?? r3.teamCode;
    fixtures.push({
      id: crypto.randomUUID(),
      matchNumber: nextMatchNo++,
      stage: 'eliminator',
      homeTeam: r3.teamCode,
      awayTeam: r4.teamCode,
      result: elimRes,
    });
    recordMatchStats(elimRes, false);

    const q2Res = simulateCricketMatch(xiMap.get(q1Loser)!, xiMap.get(elimWinner)!, {
      stage: 'qualifier_2',
      oversPerInnings,
      seed: baseSeed + 10003,
    });
    const q2Winner = q2Res.winner ?? q1Loser;
    fixtures.push({
      id: crypto.randomUUID(),
      matchNumber: nextMatchNo++,
      stage: 'qualifier_2',
      homeTeam: q1Loser,
      awayTeam: elimWinner,
      result: q2Res,
    });
    recordMatchStats(q2Res, false);

    const finalRes = simulateCricketMatch(xiMap.get(q1Winner)!, xiMap.get(q2Winner)!, {
      stage: 'final',
      oversPerInnings,
      seed: baseSeed + 10004,
    });
    champion = finalRes.winner ?? q1Winner;
    fixtures.push({
      id: crypto.randomUUID(),
      matchNumber: nextMatchNo++,
      stage: 'final',
      homeTeam: q1Winner,
      awayTeam: q2Winner,
      result: finalRes,
    });
    recordMatchStats(finalRes, false);
  }

  const allStats = Array.from(statsMap.values());
  const topRunScorers = [...allStats].sort((a, b) => b.runs - a.runs).slice(0, 5);
  const topWicketTakers = [...allStats].sort((a, b) => b.wickets - a.wickets).slice(0, 5);
  const mvpSorted = [...allStats].sort((a, b) => b.mvpPoints - a.mvpPoints);

  return {
    format,
    oversPerInnings,
    fixtures,
    pointsTable,
    orangeCap: topRunScorers[0] ?? null,
    purpleCap: topWicketTakers[0] ?? null,
    mvp: mvpSorted[0] ?? null,
    topRunScorers,
    topWicketTakers,
    champion,
  };
}
