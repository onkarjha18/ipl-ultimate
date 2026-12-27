import type {
  AuctionSetKey,
  BowlingSubtype,
  CapStatus,
  PlayerRole,
  PoolType,
  VerificationStatus,
} from './types';

export type AvailabilityStatus =
  | 'available'
  | 'retained'
  | 'injured'
  | 'unavailable'
  | 'unverified';

export interface PlayerRecord {
  id: string;
  externalRef: string;
  seasonId: string;
  fullName: string;
  country: string;
  nationality: string;
  isIndian: boolean;
  capStatus: CapStatus;
  primaryRole: PlayerRole;
  bowlingSubtype: BowlingSubtype;
  battingStyle: string | null;
  bowlingStyle: string | null;
  dateOfBirth: string | null;
  intlAppearances: {
    test: number | null;
    odi: number | null;
    t20i: number | null;
  };
  domesticTeams: string[];
  previousIplTeams: string[];
  auctionSet: AuctionSetKey;
  /** NULL when unverified — never fabricate official auction base prices. */
  basePriceLakhs: number | null;
  availabilityStatus: AvailabilityStatus;
  poolType: PoolType;
  /** Custom game simulation ratings (1–100), explicitly distinct from real-world stats. */
  overallRating: number | null;
  battingRating: number | null;
  bowlingRating: number | null;
  fieldingRating: number | null;
  photoUrl: string | null;
  isLicensedPhoto: boolean;
  verificationStatus: VerificationStatus;
  dataSource: string;
  lastVerifiedAt: string | null;
}

export interface SeasonRecord {
  id: string;
  yearLabel: string;
  name: string;
  isOfficialRules: boolean;
  playerCount: number;
  createdAt: string;
}

export interface PlayerFilterQuery {
  search?: string;
  segment?:
    | 'all'
    | 'indian'
    | 'overseas'
    | 'indian_capped'
    | 'indian_uncapped'
    | 'overseas_capped'
    | 'overseas_uncapped';
  country?: string;
  role?: PlayerRole;
  bowlingSubtype?: 'fast' | 'spin';
  auctionSet?: AuctionSetKey;
  minBasePriceLakhs?: number;
  maxBasePriceLakhs?: number;
  minRating?: number;
  maxRating?: number;
  availability?: AvailabilityStatus;
  page?: number;
  pageSize?: number;
}

export interface PlayerListResponse {
  season: SeasonRecord;
  items: PlayerRecord[];
  total: number;
  page: number;
  pageSize: number;
  countries: string[];
}

export interface PlayerImportReport {
  seasonId: string;
  added: number;
  updated: number;
  duplicatesSkipped: number;
  errors: { row: number; message: string }[];
}

export const CAP_STATUS_LABELS: Record<CapStatus, string> = {
  indian_capped: 'Indian Capped',
  indian_uncapped: 'Indian Uncapped',
  overseas_capped: 'Overseas Capped',
  overseas_uncapped: 'Overseas Uncapped',
};

export const ROLE_LABELS: Record<PlayerRole, string> = {
  batter: 'Batter',
  bowler: 'Bowler',
  all_rounder: 'All-rounder',
  wicketkeeper: 'Wicketkeeper',
};

export function countryToFlagEmoji(country: string): string {
  const map: Record<string, string> = {
    India: '🇮🇳',
    Australia: '🇦🇺',
    England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    'South Africa': '🇿🇦',
    'New Zealand': '🇳🇿',
    'West Indies': '🌴',
    Afghanistan: '🇦🇫',
    'Sri Lanka': '🇱🇰',
    Bangladesh: '🇧🇩',
    Zimbabwe: '🇿🇼',
    Ireland: '🇮🇪',
    Netherlands: '🇳🇱',
    Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    Nepal: '🇳🇵',
    'United States': '🇺🇸',
    'United Arab Emirates': '🇦🇪',
  };
  return map[country] ?? '🏏';
}
