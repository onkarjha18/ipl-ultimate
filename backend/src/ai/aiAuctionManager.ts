import type {
  AiStrategyCode,
  AuctionLotSnapshot,
  AuctionRules,
  PlayerRecord,
  TeamAuctionBudget,
} from '@shared';
import { getRequiredNextBidLakhs } from '@shared';

interface StrategyWeights {
  overallMultiplier: number;
  paceReserveRatio: number;
  batterBonus: number;
  bowlerBonus: number;
  allRounderBonus: number;
  wicketkeeperBonus: number;
  marqueeBonus: number;
}

const STRATEGY_WEIGHTS: Record<AiStrategyCode, StrategyWeights> = {
  aggressive: {
    overallMultiplier: 1.2,
    paceReserveRatio: 0.12,
    batterBonus: 1.05,
    bowlerBonus: 1.05,
    allRounderBonus: 1.12,
    wicketkeeperBonus: 1.05,
    marqueeBonus: 1.25,
  },
  budget_conscious: {
    overallMultiplier: 0.82,
    paceReserveRatio: 0.35,
    batterBonus: 0.96,
    bowlerBonus: 0.98,
    allRounderBonus: 1.02,
    wicketkeeperBonus: 1.0,
    marqueeBonus: 0.88,
  },
  balanced: {
    overallMultiplier: 1.0,
    paceReserveRatio: 0.22,
    batterBonus: 1.0,
    bowlerBonus: 1.0,
    allRounderBonus: 1.06,
    wicketkeeperBonus: 1.04,
    marqueeBonus: 1.08,
  },
  bowling_focused: {
    overallMultiplier: 0.98,
    paceReserveRatio: 0.22,
    batterBonus: 0.9,
    bowlerBonus: 1.24,
    allRounderBonus: 1.04,
    wicketkeeperBonus: 1.0,
    marqueeBonus: 1.05,
  },
  batting_focused: {
    overallMultiplier: 0.98,
    paceReserveRatio: 0.22,
    batterBonus: 1.24,
    bowlerBonus: 0.9,
    allRounderBonus: 1.05,
    wicketkeeperBonus: 1.1,
    marqueeBonus: 1.08,
  },
};

const ROLE_TARGETS = {
  wicketkeeper: 2,
  batter: 4,
  bowler: 6,
  all_rounder: 2,
} as const;

export interface AiBidEvaluation {
  shouldBid: boolean;
  nextBidLakhs: number;
  maxAcceptableBidLakhs: number;
  reason: string;
}

/**
 * 9-Step Intelligent AI Auction Evaluator (matches AI_MANAGER.md).
 * Never bids randomly — evaluates squad needs, supply scarcity, fair value,
 * personality strategy, mandatory slot reserve, and overseas limits.
 */
export function evaluateAiBid(
  budget: TeamAuctionBudget,
  lot: AuctionLotSnapshot,
  rules: AuctionRules,
  remainingSupplySameRole: number
): AiBidEvaluation {
  const player = lot.player;
  const strategyCode: AiStrategyCode = budget.aiStrategy ?? 'balanced';
  const weights = STRATEGY_WEIGHTS[strategyCode];
  const nextBidLakhs = getRequiredNextBidLakhs(lot.currentBidLakhs, lot.basePriceLakhs);

  // Legal hard-stops first
  if (lot.highestBidderTeamCode === budget.teamCode) {
    return { shouldBid: false, nextBidLakhs, maxAcceptableBidLakhs: 0, reason: 'Already highest bidder' };
  }
  if (budget.squadCount >= rules.maxSquadSize) {
    return { shouldBid: false, nextBidLakhs, maxAcceptableBidLakhs: 0, reason: 'Squad full' };
  }
  if (!player.isIndian && budget.overseasCount >= rules.maxOverseasSquad) {
    return { shouldBid: false, nextBidLakhs, maxAcceptableBidLakhs: 0, reason: 'Overseas cap reached' };
  }

  const lowestTier = Math.min(...rules.basePriceTiersLakhs);
  const minSlotsLeftAfter = Math.max(0, rules.minSquadSize - budget.squadCount - 1);
  const mandatoryReserve = minSlotsLeftAfter * lowestTier;
  const safeSpendable = budget.remainingLakhs - mandatoryReserve;

  if (nextBidLakhs > safeSpendable) {
    return {
      shouldBid: false,
      nextBidLakhs,
      maxAcceptableBidLakhs: Math.max(0, safeSpendable),
      reason: 'Insufficient reserve for minimum remaining squad slots',
    };
  }

  // Step 1–2: Squad analysis & missing role urgency
  const currentRoleCount =
    player.primaryRole === 'wicketkeeper'
      ? budget.wicketkeeperCount
      : player.primaryRole === 'batter'
        ? budget.batterCount
        : player.primaryRole === 'bowler'
          ? budget.bowlerCount
          : budget.allRounderCount;

  const targetCount = ROLE_TARGETS[player.primaryRole];
  const deficit = Math.max(0, targetCount - currentRoleCount);
  const roleNeedMultiplier =
    deficit >= 2 ? 1.38 : deficit === 1 ? 1.16 : budget.squadCount < 10 ? 0.94 : 0.72;

  // Step 3: Supply scarcity bonus
  const scarcityMultiplier =
    remainingSupplySameRole <= 3 ? 1.2 : remainingSupplySameRole <= 8 ? 1.08 : 0.96;

  // Step 4: Fair market value from custom game rating + Indian slot premium
  const rating = player.overallRating ?? 72;
  const baseValueFromRating = Math.round(
    Math.pow(Math.max(0.1, (rating - 60) / 36), 2.15) * 1400 + 30
  );
  const indianSlotBonus = player.isIndian ? 1.18 : 1.0;

  // Step 5: Strategy personality weights
  const rolePersonalityWeight =
    player.primaryRole === 'wicketkeeper'
      ? weights.wicketkeeperBonus
      : player.primaryRole === 'batter'
        ? weights.batterBonus
        : player.primaryRole === 'bowler'
          ? weights.bowlerBonus
          : weights.allRounderBonus;
  const marqueeWeight = lot.auctionSet === 'marquee' ? weights.marqueeBonus : 1.0;

  const estimatedValue =
    baseValueFromRating *
    indianSlotBonus *
    weights.overallMultiplier *
    rolePersonalityWeight *
    marqueeWeight;

  // Step 6: Pacing reserve so AI doesn't blow 90% of purse in Set 1
  const pacingCap = Math.max(
    lot.basePriceLakhs,
    Math.round(safeSpendable * (1 - weights.paceReserveRatio * (minSlotsLeftAfter / Math.max(1, rules.minSquadSize))))
  );

  // Step 7: Max acceptable bid
  const maxAcceptableBidLakhs = Math.max(
    lot.basePriceLakhs,
    Math.min(
      safeSpendable,
      pacingCap,
      Math.round((estimatedValue * roleNeedMultiplier * scarcityMultiplier) / 5) * 5
    )
  );

  // Step 8–9: Bid if fair & affordable, else pass cleanly
  if (nextBidLakhs <= maxAcceptableBidLakhs) {
    return {
      shouldBid: true,
      nextBidLakhs,
      maxAcceptableBidLakhs,
      reason: `Value fits (${strategyCode}, need x${roleNeedMultiplier.toFixed(2)})`,
    };
  }

  return {
    shouldBid: false,
    nextBidLakhs,
    maxAcceptableBidLakhs,
    reason: `Price exceeds AI valuation (${maxAcceptableBidLakhs}L)`,
  };
}

export function countRemainingSupplyByRole(
  queuedPlayers: readonly PlayerRecord[],
  role: PlayerRecord['primaryRole']
): number {
  return queuedPlayers.filter((p) => p.primaryRole === role).length;
}
