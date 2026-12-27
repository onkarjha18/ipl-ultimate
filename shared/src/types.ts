export type RoomStatus =
  | 'lobby'
  | 'team_selection'
  | 'auction_waiting'
  | 'auction_live'
  | 'squad_management'
  | 'tournament'
  | 'completed';

export type OwnershipType = 'available' | 'human' | 'ai';
export type ControllerMode = 'none' | 'human' | 'ai';

export type CapStatus =
  | 'indian_capped'
  | 'indian_uncapped'
  | 'overseas_capped'
  | 'overseas_uncapped';

export type PlayerRole = 'batter' | 'bowler' | 'all_rounder' | 'wicketkeeper';
export type BowlingSubtype = 'fast' | 'medium' | 'spin' | 'none';
export type VerificationStatus = 'verified' | 'unverified' | 'sample';
export type PoolType = 'official_registered' | 'custom_expanded' | 'sample_pool';

export type AuctionSetKey =
  | 'marquee'
  | 'capped_batters'
  | 'capped_bowlers'
  | 'capped_all_rounders'
  | 'capped_wicketkeepers'
  | 'uncapped_indian_batters'
  | 'uncapped_indian_bowlers'
  | 'uncapped_indian_all_rounders'
  | 'uncapped_indian_wicketkeepers'
  | 'overseas_emerging'
  | 'accelerated'
  | 'unsold';

export type AiStrategyCode =
  | 'aggressive'
  | 'budget_conscious'
  | 'balanced'
  | 'bowling_focused'
  | 'batting_focused';

export interface AuctionRules {
  label: string;
  isOfficialRules: boolean;
  startingPurseLakhs: number;
  minSquadSize: number;
  maxSquadSize: number;
  maxOverseasSquad: number;
  maxOverseasPlayingXI: number;
  bidTimerSeconds: number;
  reconnectTimeoutSeconds: number;
  enableRetention: boolean;
  enableRtm: boolean;
  enableUnsoldRounds: boolean;
  basePriceTiersLakhs: number[];
}

export const DEFAULT_CUSTOM_AUCTION_RULES: AuctionRules = {
  label: 'Custom Game Rules (Default)',
  isOfficialRules: false,
  startingPurseLakhs: 12000, // Rs 120 Cr
  minSquadSize: 18,
  maxSquadSize: 25,
  maxOverseasSquad: 8,
  maxOverseasPlayingXI: 4,
  bidTimerSeconds: 15,
  reconnectTimeoutSeconds: 60,
  enableRetention: false,
  enableRtm: false,
  enableUnsoldRounds: true,
  basePriceTiersLakhs: [30, 40, 50, 75, 100, 125, 150, 200],
};

export const AUCTION_SET_LABELS: Record<AuctionSetKey, string> = {
  marquee: 'Marquee Players',
  capped_batters: 'Capped Batters',
  capped_bowlers: 'Capped Bowlers',
  capped_all_rounders: 'Capped All-rounders',
  capped_wicketkeepers: 'Capped Wicketkeepers',
  uncapped_indian_batters: 'Uncapped Indian Batters',
  uncapped_indian_bowlers: 'Uncapped Indian Bowlers',
  uncapped_indian_all_rounders: 'Uncapped Indian All-rounders',
  uncapped_indian_wicketkeepers: 'Uncapped Indian Wicketkeepers',
  overseas_emerging: 'Overseas Emerging Players',
  accelerated: 'Accelerated Auction Players',
  unsold: 'Unsold Players',
};
