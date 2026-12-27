import type {
  FranchiseCode,
  PlayerRecord,
  PlayingXIConfig,
  TeamStrengthSummary,
} from '@shared';
import { RoomError } from '../rooms/roomStore';

export function calculateTeamStrength(
  teamCode: FranchiseCode,
  squad: readonly PlayerRecord[]
): TeamStrengthSummary {
  const indianCount = squad.filter((p) => p.isIndian).length;
  const overseasCount = squad.length - indianCount;
  const wicketkeeperCount = squad.filter((p) => p.primaryRole === 'wicketkeeper').length;

  const avg = (vals: number[]) =>
    vals.length === 0 ? 0 : Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);

  const batters = squad.filter(
    (p) => p.primaryRole === 'batter' || p.primaryRole === 'wicketkeeper'
  );
  const bowlers = squad.filter((p) => p.primaryRole === 'bowler');
  const allRounders = squad.filter((p) => p.primaryRole === 'all_rounder');

  return {
    teamCode,
    squadCount: squad.length,
    indianCount,
    overseasCount,
    wicketkeeperCount,
    battingStrength: avg(batters.map((p) => p.battingRating ?? 70)),
    bowlingStrength: avg(bowlers.map((p) => p.bowlingRating ?? 70)),
    allRounderStrength: avg(allRounders.map((p) => p.overallRating ?? 70)),
    overallStrength: avg(squad.map((p) => p.overallRating ?? 70)),
  };
}

export function validatePlayingXI(
  config: PlayingXIConfig,
  squad: readonly PlayerRecord[],
  maxOverseasPlayingXI = 4
): void {
  const squadRefs = new Set(squad.map((p) => p.externalRef));
  if (config.playingXI.length !== 11) {
    throw new RoomError(
      'INVALID_PLAYING_XI',
      `Playing XI must contain exactly 11 players (received ${config.playingXI.length}).`,
      400
    );
  }

  const seenRefs = new Set<string>();
  let overseasCount = 0;
  let wkCount = 0;

  for (const player of config.playingXI) {
    if (!squadRefs.has(player.externalRef)) {
      throw new RoomError(
        'PLAYER_NOT_IN_SQUAD',
        `${player.fullName} does not belong to ${config.teamCode}.`,
        400
      );
    }
    if (seenRefs.has(player.externalRef)) {
      throw new RoomError(
        'DUPLICATE_IN_XI',
        `${player.fullName} appears more than once in the Playing XI.`,
        400
      );
    }
    seenRefs.add(player.externalRef);
    if (!player.isIndian) overseasCount += 1;
    if (player.primaryRole === 'wicketkeeper') wkCount += 1;
  }

  if (overseasCount > maxOverseasPlayingXI) {
    throw new RoomError(
      'XI_OVERSEAS_LIMIT',
      `Playing XI has ${overseasCount} overseas players (maximum ${maxOverseasPlayingXI}).`,
      400
    );
  }
  if (wkCount < 1) {
    throw new RoomError(
      'NO_WICKETKEEPER',
      'Playing XI must include at least 1 wicketkeeper.',
      400
    );
  }
  if (!seenRefs.has(config.captainExternalRef)) {
    throw new RoomError(
      'INVALID_CAPTAIN',
      'Captain must be inside the selected Playing XI.',
      400
    );
  }
  if (!seenRefs.has(config.wicketkeeperExternalRef)) {
    throw new RoomError(
      'INVALID_WICKETKEEPER',
      'Designated wicketkeeper must be inside the selected Playing XI.',
      400
    );
  }
}

/**
 * Intelligent AI selector that picks a legal, balanced 11-player lineup:
 * - Respects max overseas limit (default 4)
 * - Guarantees at least 1 wicketkeeper
 * - Balances batters, all-rounders, and bowlers
 * - Orders batting logically (top-order -> middle -> finishers -> tail)
 */
export function buildAiPlayingXI(
  teamCode: FranchiseCode,
  squad: readonly PlayerRecord[],
  maxOverseasPlayingXI = 4
): PlayingXIConfig {
  if (squad.length < 11) {
    throw new RoomError(
      'SQUAD_TOO_SMALL',
      `${teamCode} needs at least 11 players to form a Playing XI (has ${squad.length}).`,
      400
    );
  }

  const byRating = [...squad].sort((a, b) => (b.overallRating ?? 0) - (a.overallRating ?? 0));
  const picked: PlayerRecord[] = [];
  const used = new Set<string>();
  let overseasUsed = 0;

  const canAdd = (p: PlayerRecord) => {
    if (used.has(p.externalRef)) return false;
    if (!p.isIndian && overseasUsed >= maxOverseasPlayingXI) return false;
    return true;
  };
  const add = (p: PlayerRecord) => {
    picked.push(p);
    used.add(p.externalRef);
    if (!p.isIndian) overseasUsed += 1;
  };

  // 1. Guarantee 1 best legal wicketkeeper
  const wk = byRating.find((p) => p.primaryRole === 'wicketkeeper' && canAdd(p));
  if (wk) add(wk);

  // 2. Pick top 4 bowlers
  for (const p of byRating.filter((x) => x.primaryRole === 'bowler')) {
    if (picked.filter((x) => x.primaryRole === 'bowler').length >= 4) break;
    if (canAdd(p)) add(p);
  }

  // 3. Pick top 2 all-rounders
  for (const p of byRating.filter((x) => x.primaryRole === 'all_rounder')) {
    if (picked.filter((x) => x.primaryRole === 'all_rounder').length >= 2) break;
    if (canAdd(p)) add(p);
  }

  // 4. Fill remaining slots with best available legal players
  for (const p of byRating) {
    if (picked.length >= 11) break;
    if (canAdd(p)) add(p);
  }

  // 5. Fallback if overseas distribution forced fewer than 11 (prefer Indian remaining)
  if (picked.length < 11) {
    for (const p of byRating) {
      if (picked.length >= 11) break;
      if (!used.has(p.externalRef) && p.isIndian) add(p);
    }
  }

  // Logical batting order: batters/WK -> all-rounders -> bowlers
  const battingRoleOrder = (p: PlayerRecord) =>
    p.primaryRole === 'batter' || p.primaryRole === 'wicketkeeper'
      ? 0
      : p.primaryRole === 'all_rounder'
        ? 1
        : 2;

  const orderedXI = [...picked].sort(
    (a, b) =>
      battingRoleOrder(a) - battingRoleOrder(b) ||
      (b.battingRating ?? 0) - (a.battingRating ?? 0)
  );

  const bowlersForRotation = [...orderedXI]
    .sort((a, b) => (b.bowlingRating ?? 0) - (a.bowlingRating ?? 0))
    .slice(0, 5)
    .map((p) => p.externalRef);

  const wkSelected =
    orderedXI.find((p) => p.primaryRole === 'wicketkeeper') ?? orderedXI[0];
  const captain = [...orderedXI].sort(
    (a, b) => (b.overallRating ?? 0) - (a.overallRating ?? 0)
  )[0];
  const substitutes = byRating
    .filter((p) => !used.has(p.externalRef))
    .slice(0, 5);

  return {
    teamCode,
    playingXI: orderedXI,
    substitutes,
    captainExternalRef: captain.externalRef,
    wicketkeeperExternalRef: wkSelected.externalRef,
    bowlingOrderRefs: bowlersForRotation,
    fieldingStrategy: 'balanced',
  };
}
