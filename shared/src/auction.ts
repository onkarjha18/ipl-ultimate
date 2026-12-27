import type { FranchiseCode } from './franchises';
import type { PlayerRecord } from './players';
import type { AiStrategyCode, AuctionSetKey } from './types';

export const DEFAULT_AUCTION_SET_ORDER: readonly AuctionSetKey[] = [
  'marquee',
  'capped_batters',
  'capped_bowlers',
  'capped_all_rounders',
  'capped_wicketkeepers',
  'uncapped_indian_batters',
  'uncapped_indian_bowlers',
  'uncapped_indian_all_rounders',
  'uncapped_indian_wicketkeepers',
  'overseas_emerging',
  'accelerated',
  'unsold',
];

export interface BidIncrementRule {
  upToLakhs: number | null;
  incrementLakhs: number;
}

/** Custom game increment ladder (configurable per room/season). */
export const DEFAULT_INCREMENT_LADDER: readonly BidIncrementRule[] = [
  { upToLakhs: 100, incrementLakhs: 5 },   // Below Rs 1 Cr -> +5 L
  { upToLakhs: 200, incrementLakhs: 10 },  // Rs 1–2 Cr -> +10 L
  { upToLakhs: 500, incrementLakhs: 20 },  // Rs 2–5 Cr -> +20 L
  { upToLakhs: null, incrementLakhs: 25 }, // Rs 5 Cr+ -> +25 L
];

export function getBidIncrementLakhs(
  currentBidLakhs: number,
  ladder: readonly BidIncrementRule[] = DEFAULT_INCREMENT_LADDER
): number {
  for (const tier of ladder) {
    if (tier.upToLakhs === null || currentBidLakhs < tier.upToLakhs) {
      return tier.incrementLakhs;
    }
  }
  return 25;
}

export function getRequiredNextBidLakhs(
  currentBidLakhs: number | null,
  basePriceLakhs: number,
  ladder: readonly BidIncrementRule[] = DEFAULT_INCREMENT_LADDER
): number {
  if (currentBidLakhs === null) return basePriceLakhs;
  return currentBidLakhs + getBidIncrementLakhs(currentBidLakhs, ladder);
}

/**
 * Custom fallback base price derived purely from game rating when a sample player
 * has no verified official base price. NEVER presented as an official IPL price.
 */
export function deriveCustomFallbackBasePriceLakhs(overallRating: number | null): number {
  const r = overallRating ?? 70;
  if (r >= 90) return 200;
  if (r >= 85) return 150;
  if (r >= 80) return 100;
  if (r >= 76) return 75;
  if (r >= 72) return 50;
  return 30;
}

export function formatLakhsToDisplay(lakhs: number): string {
  if (lakhs >= 100) {
    return `Rs ${(lakhs / 100).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  return `Rs ${lakhs} L`;
}

export type AuctionStatus =
  | 'waiting'
  | 'live'
  | 'paused'
  | 'unsold_round'
  | 'completed';

export type BidSource = 'human' | 'ai' | 'rtm';

export interface AuctionBidRecord {
  id: string;
  lotId: string;
  teamCode: FranchiseCode;
  source: BidSource;
  amountLakhs: number;
  createdAt: string;
}

export interface SquadPlayerEntry {
  player: PlayerRecord;
  acquiredVia: 'auction' | 'retention' | 'rtm';
  purchasePriceLakhs: number;
  inPlayingXI: boolean;
  isSubstitute: boolean;
  isCaptain: boolean;
  isWicketkeeper: boolean;
  battingOrder: number | null;
}

export interface TeamAuctionBudget {
  teamCode: FranchiseCode;
  startingPurseLakhs: number;
  spentLakhs: number;
  remainingLakhs: number;
  squadCount: number;
  overseasCount: number;
  wicketkeeperCount: number;
  batterCount: number;
  bowlerCount: number;
  allRounderCount: number;
  aiStrategy: AiStrategyCode | null;
  isTemporaryTakeover: boolean;
  squad: SquadPlayerEntry[];
}

export interface AuctionLotSnapshot {
  id: string;
  player: PlayerRecord;
  auctionSet: AuctionSetKey;
  roundNumber: number;
  lotOrder: number;
  basePriceLakhs: number;
  isCustomFallbackBasePrice: boolean;
  status: 'queued' | 'active' | 'sold' | 'unsold';
  currentBidLakhs: number | null;
  highestBidderTeamCode: FranchiseCode | null;
  soldPriceLakhs: number | null;
  bidDeadlineAt: string | null;
}

export interface TakeoverLogEntry {
  teamCode: FranchiseCode;
  message: string;
  timestamp: string;
}

export interface AuctionSnapshot {
  roomId: string;
  status: AuctionStatus;
  setOrder: AuctionSetKey[];
  currentLot: AuctionLotSnapshot | null;
  remainingLotsCount: number;
  soldCount: number;
  unsoldCount: number;
  recentBids: AuctionBidRecord[];
  soldHistory: AuctionLotSnapshot[];
  teamBudgets: TeamAuctionBudget[];
  takeoverLogs: TakeoverLogEntry[];
}
