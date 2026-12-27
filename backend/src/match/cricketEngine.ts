import crypto from 'node:crypto';
import type {
  BatterScoreLine,
  BowlerScoreLine,
  DeliveryRecord,
  InningsSummary,
  MatchSimulationResult,
  PitchType,
  PlayoffStage,
  PlayingXIConfig,
} from '@shared';

/** Deterministic seeded PRNG (Mulberry32) so tests and replays are reproducible. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function chooseBowlerIndex(
  bowlingOrderCount: number,
  previousBowlerIdx: number,
  overNumber: number
): number {
  const candidate = overNumber % Math.max(1, bowlingOrderCount);
  if (candidate === previousBowlerIdx && bowlingOrderCount > 1) {
    return (candidate + 1) % bowlingOrderCount;
  }
  return candidate;
}

function simulateInnings(
  inningsNumber: 1 | 2,
  battingConfig: PlayingXIConfig,
  bowlingConfig: PlayingXIConfig,
  oversPerInnings: number,
  pitchType: PitchType,
  target: number | null,
  rng: () => number
): InningsSummary {
  const allottedBalls = oversPerInnings * 6;
  const xi = battingConfig.playingXI;
  const bowlingOrder = bowlingConfig.bowlingOrderRefs
    .map((ref) => bowlingConfig.playingXI.find((p) => p.externalRef === ref))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const bowlers = bowlingOrder.length > 0 ? bowlingOrder : bowlingConfig.playingXI.slice(-5);

  const battingMap = new Map<string, BatterScoreLine>();
  for (const p of xi) {
    battingMap.set(p.externalRef, {
      externalRef: p.externalRef,
      name: p.fullName,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      out: false,
      dismissal: 'not out',
    });
  }

  const bowlingMap = new Map<string, BowlerScoreLine>();
  for (const p of bowlers) {
    bowlingMap.set(p.externalRef, {
      externalRef: p.externalRef,
      name: p.fullName,
      legalBalls: 0,
      runsConceded: 0,
      wickets: 0,
      wides: 0,
      noBalls: 0,
    });
  }

  let totalRuns = 0;
  let wickets = 0;
  let legalBalls = 0;
  let sequenceNo = 0;
  let strikerIdx = 0;
  let nonStrikerIdx = 1;
  let nextBatterIdx = 2;
  let prevBowlerIdx = -1;
  let currentBowlerIdx = chooseBowlerIndex(bowlers.length, prevBowlerIdx, 0);
  let isFreeHit = false;

  const extras = { wides: 0, noBalls: 0, byes: 0, legByes: 0, total: 0 };
  const deliveries: DeliveryRecord[] = [];

  const pitchBatMod =
    pitchType === 'flat' ? 0.08 : pitchType === 'pace' ? -0.05 : pitchType === 'spin' ? -0.04 : 0;

  while (legalBalls < allottedBalls && wickets < 10) {
    if (target !== null && totalRuns >= target) break;

    const overNumber = Math.floor(legalBalls / 6);
    const ballInOver = (legalBalls % 6) + 1;
    const striker = xi[strikerIdx];
    const nonStriker = xi[nonStrikerIdx];
    const bowler = bowlers[currentBowlerIdx];
    const batLine = battingMap.get(striker.externalRef)!;
    const bowlLine = bowlingMap.get(bowler.externalRef)!;

    // Tactical AI aggression adjustment based on wickets & required run rate
    const ballsLeft = Math.max(1, allottedBalls - legalBalls);
    const rrr = target !== null ? ((target - totalRuns) / ballsLeft) * 6 : 8.5;
    const aggression =
      target !== null && rrr > 10.5 ? 0.08 : wickets >= 7 ? -0.07 : legalBalls < 36 ? 0.04 : 0;

    const batRating = striker.battingRating ?? 70;
    const bowlRating = bowler.bowlingRating ?? 70;
    const spinBonus = pitchType === 'spin' && bowler.bowlingSubtype === 'spin' ? 6 : 0;
    const paceBonus = pitchType === 'pace' && bowler.bowlingSubtype === 'fast' ? 6 : 0;
    const skillEdge = (batRating - (bowlRating + spinBonus + paceBonus)) / 100;

    sequenceNo += 1;
    const roll = rng();

    // 1. Extras check: Wide (~3%) or No-Ball (~1.2%)
    if (roll < 0.03) {
      totalRuns += 1;
      extras.wides += 1;
      extras.total += 1;
      bowlLine.runsConceded += 1;
      bowlLine.wides += 1;
      deliveries.push({
        sequenceNo,
        overNumber,
        ballInOver,
        isLegal: false,
        strikerName: striker.fullName,
        nonStrikerName: nonStriker.fullName,
        bowlerName: bowler.fullName,
        runsBatter: 0,
        runsExtras: 1,
        extraType: 'wide',
        isWicket: false,
        wicketType: null,
        dismissedName: null,
        commentary: `${bowler.fullName} bowls a wide down leg (+1).`,
      });
      continue;
    }

    if (roll < 0.042) {
      totalRuns += 1;
      extras.noBalls += 1;
      extras.total += 1;
      bowlLine.runsConceded += 1;
      bowlLine.noBalls += 1;
      isFreeHit = true;
      deliveries.push({
        sequenceNo,
        overNumber,
        ballInOver,
        isLegal: false,
        strikerName: striker.fullName,
        nonStrikerName: nonStriker.fullName,
        bowlerName: bowler.fullName,
        runsBatter: 0,
        runsExtras: 1,
        extraType: 'no_ball',
        isWicket: false,
        wicketType: null,
        dismissedName: null,
        commentary: `No-ball! ${bowler.fullName} oversteps — Free Hit coming up.`,
      });
      continue;
    }

    // Legal delivery
    legalBalls += 1;
    batLine.balls += 1;
    bowlLine.legalBalls += 1;

    // 2. Bye / Leg-bye (~2%)
    if (roll < 0.062) {
      const byeType: 'bye' | 'leg_bye' = rng() < 0.5 ? 'bye' : 'leg_bye';
      const byeRuns = rng() < 0.8 ? 1 : 2;
      totalRuns += byeRuns;
      extras.total += byeRuns;
      if (byeType === 'bye') extras.byes += byeRuns;
      else extras.legByes += byeRuns;
      if (byeRuns % 2 === 1) [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
      isFreeHit = false;
      deliveries.push({
        sequenceNo,
        overNumber,
        ballInOver,
        isLegal: true,
        strikerName: striker.fullName,
        nonStrikerName: nonStriker.fullName,
        bowlerName: bowler.fullName,
        runsBatter: 0,
        runsExtras: byeRuns,
        extraType: byeType,
        isWicket: false,
        wicketType: null,
        dismissedName: null,
        commentary: `${byeRuns} ${byeType.replace('_', '-')} taken.`,
      });
    } else {
      // 3. Wicket probability (clamped cleanly; free hit allows only run-out)
      const wicketChance = Math.max(0.02, Math.min(0.11, 0.052 - skillEdge * 0.03 + aggression * 0.25));
      const outcomeRoll = rng();

      if (outcomeRoll < wicketChance) {
        if (isFreeHit) {
          // Only run-out can happen on a free hit (rare)
          const runOutHappens = rng() < 0.15;
          if (runOutHappens) {
            wickets += 1;
            batLine.out = true;
            batLine.dismissal = 'run out (free hit)';
            deliveries.push({
              sequenceNo,
              overNumber,
              ballInOver,
              isLegal: true,
              strikerName: striker.fullName,
              nonStrikerName: nonStriker.fullName,
              bowlerName: bowler.fullName,
              runsBatter: 0,
              runsExtras: 0,
              extraType: null,
              isWicket: true,
              wicketType: 'run_out',
              dismissedName: striker.fullName,
              commentary: `WICKET! ${striker.fullName} is run out on a free hit!`,
            });
            if (wickets < 10) strikerIdx = nextBatterIdx++;
          } else {
            deliveries.push({
              sequenceNo,
              overNumber,
              ballInOver,
              isLegal: true,
              strikerName: striker.fullName,
              nonStrikerName: nonStriker.fullName,
              bowlerName: bowler.fullName,
              runsBatter: 0,
              runsExtras: 0,
              extraType: null,
              isWicket: false,
              wicketType: null,
              dismissedName: null,
              commentary: `Survived the free hit — dot ball.`,
            });
          }
          isFreeHit = false;
        } else {
          const modes: DeliveryRecord['wicketType'][] = [
            'caught',
            'bowled',
            'lbw',
            'caught',
            'run_out',
            'stumped',
          ];
          const wType = modes[Math.floor(rng() * modes.length)]!;
          wickets += 1;
          batLine.out = true;
          batLine.dismissal = wType === 'caught' ? `c & b ${bowler.fullName}` : `${wType} b ${bowler.fullName}`;
          if (wType !== 'run_out') bowlLine.wickets += 1;
          deliveries.push({
            sequenceNo,
            overNumber,
            ballInOver,
            isLegal: true,
            strikerName: striker.fullName,
            nonStrikerName: nonStriker.fullName,
            bowlerName: bowler.fullName,
            runsBatter: 0,
            runsExtras: 0,
            extraType: null,
            isWicket: true,
            wicketType: wType,
            dismissedName: striker.fullName,
            commentary: `WICKET! ${striker.fullName} dismissed (${wType.replace('_', ' ')}).`,
          });
          if (wickets < 10) strikerIdx = nextBatterIdx++;
          isFreeHit = false;
        }
      } else {
        // 4. Scoring shot (0, 1, 2, 3, 4, 6)
        const sRoll = rng() + skillEdge * 0.14 + pitchBatMod + aggression;
        let runsBatter = 0;
        if (sRoll > 0.91) runsBatter = 6;
        else if (sRoll > 0.77) runsBatter = 4;
        else if (sRoll > 0.72) runsBatter = 3;
        else if (sRoll > 0.61) runsBatter = 2;
        else if (sRoll > 0.31) runsBatter = 1;

        totalRuns += runsBatter;
        batLine.runs += runsBatter;
        bowlLine.runsConceded += runsBatter;
        if (runsBatter === 4) batLine.fours += 1;
        if (runsBatter === 6) batLine.sixes += 1;

        if (runsBatter % 2 === 1) {
          [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
        }
        isFreeHit = false;

        const shotDesc =
          runsBatter === 6
            ? `SIX! Massive strike by ${striker.fullName}!`
            : runsBatter === 4
              ? `FOUR! Cracked to the boundary by ${striker.fullName}.`
              : runsBatter === 0
                ? `Dot ball from ${bowler.fullName}.`
                : `${runsBatter} run${runsBatter === 1 ? '' : 's'} taken by ${striker.fullName}.`;

        deliveries.push({
          sequenceNo,
          overNumber,
          ballInOver,
          isLegal: true,
          strikerName: striker.fullName,
          nonStrikerName: nonStriker.fullName,
          bowlerName: bowler.fullName,
          runsBatter,
          runsExtras: 0,
          extraType: null,
          isWicket: false,
          wicketType: null,
          dismissedName: null,
          commentary: shotDesc,
        });
      }
    }

    // End of over: rotate strike & pick next bowler
    if (legalBalls % 6 === 0 && legalBalls < allottedBalls && wickets < 10) {
      [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
      prevBowlerIdx = currentBowlerIdx;
      currentBowlerIdx = chooseBowlerIndex(
        bowlers.length,
        prevBowlerIdx,
        Math.floor(legalBalls / 6)
      );
    }
  }

  return {
    inningsNumber,
    battingTeam: battingConfig.teamCode,
    bowlingTeam: bowlingConfig.teamCode,
    totalRuns,
    wickets,
    legalBalls,
    allottedBalls,
    extras,
    battingCard: Array.from(battingMap.values()),
    bowlingCard: Array.from(bowlingMap.values()).filter((b) => b.legalBalls > 0 || b.wides > 0 || b.noBalls > 0),
    deliveries,
  };
}

export interface SimulateMatchOptions {
  stage?: PlayoffStage;
  oversPerInnings?: number;
  pitchType?: PitchType;
  seed?: number;
}

export function simulateCricketMatch(
  teamA: PlayingXIConfig,
  teamB: PlayingXIConfig,
  options: SimulateMatchOptions = {}
): MatchSimulationResult {
  const stage = options.stage ?? 'league';
  const oversPerInnings = Math.max(1, Math.min(20, options.oversPerInnings ?? 20));
  const pitchType = options.pitchType ?? 'balanced';
  const rng = createRng(options.seed ?? Math.floor(Math.random() * 1_000_000_000));

  const tossWinner = rng() < 0.5 ? teamA.teamCode : teamB.teamCode;
  const tossDecision: 'bat' | 'bowl' = rng() < 0.55 ? 'bowl' : 'bat';

  const firstBat =
    (tossWinner === teamA.teamCode && tossDecision === 'bat') ||
    (tossWinner === teamB.teamCode && tossDecision === 'bowl')
      ? teamA
      : teamB;
  const secondBat = firstBat.teamCode === teamA.teamCode ? teamB : teamA;

  const innings1 = simulateInnings(1, firstBat, secondBat, oversPerInnings, pitchType, null, rng);
  const innings2 = simulateInnings(
    2,
    secondBat,
    firstBat,
    oversPerInnings,
    pitchType,
    innings1.totalRuns + 1,
    rng
  );

  let winner: MatchSimulationResult['winner'] = null;
  let isTie = false;
  let resultSummary = '';

  if (innings2.totalRuns > innings1.totalRuns) {
    winner = secondBat.teamCode;
    const wicketsLeft = 10 - innings2.wickets;
    resultSummary = `${secondBat.teamCode} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`;
  } else if (innings1.totalRuns > innings2.totalRuns) {
    winner = firstBat.teamCode;
    const margin = innings1.totalRuns - innings2.totalRuns;
    resultSummary = `${firstBat.teamCode} won by ${margin} run${margin === 1 ? '' : 's'}`;
  } else {
    isTie = true;
    resultSummary = 'Match Tied';
  }

  return {
    id: crypto.randomUUID(),
    stage,
    oversPerInnings,
    pitchType,
    teamA: teamA.teamCode,
    teamB: teamB.teamCode,
    tossWinner,
    tossDecision,
    innings1,
    innings2,
    winner,
    isTie,
    resultSummary,
  };
}
