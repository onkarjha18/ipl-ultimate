import type { FranchiseCode } from './franchises';
import type { PlayerRecord } from './players';

export type FieldingStrategy = 'aggressive' | 'balanced' | 'defensive' | 'death_ring';
export type PitchType = 'balanced' | 'flat' | 'pace' | 'spin';
export type PlayoffStage = 'league' | 'qualifier_1' | 'eliminator' | 'qualifier_2' | 'final';

export interface PlayingXIConfig {
  teamCode: FranchiseCode;
  playingXI: PlayerRecord[];
  substitutes: PlayerRecord[];
  captainExternalRef: string;
  wicketkeeperExternalRef: string;
  bowlingOrderRefs: string[];
  fieldingStrategy: FieldingStrategy;
}

export interface TeamStrengthSummary {
  teamCode: FranchiseCode;
  squadCount: number;
  indianCount: number;
  overseasCount: number;
  wicketkeeperCount: number;
  battingStrength: number;
  bowlingStrength: number;
  allRounderStrength: number;
  overallStrength: number;
}

export interface DeliveryRecord {
  sequenceNo: number;
  overNumber: number;
  ballInOver: number;
  isLegal: boolean;
  strikerName: string;
  nonStrikerName: string;
  bowlerName: string;
  runsBatter: number;
  runsExtras: number;
  extraType: 'wide' | 'no_ball' | 'bye' | 'leg_bye' | null;
  isWicket: boolean;
  wicketType: 'bowled' | 'caught' | 'lbw' | 'run_out' | 'stumped' | 'hit_wicket' | null;
  dismissedName: string | null;
  commentary: string;
}

export interface BatterScoreLine {
  externalRef: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  out: boolean;
  dismissal: string;
}

export interface BowlerScoreLine {
  externalRef: string;
  name: string;
  legalBalls: number;
  runsConceded: number;
  wickets: number;
  wides: number;
  noBalls: number;
}

export interface InningsSummary {
  inningsNumber: 1 | 2;
  battingTeam: FranchiseCode;
  bowlingTeam: FranchiseCode;
  totalRuns: number;
  wickets: number;
  legalBalls: number;
  allottedBalls: number;
  extras: {
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
    total: number;
  };
  battingCard: BatterScoreLine[];
  bowlingCard: BowlerScoreLine[];
  deliveries: DeliveryRecord[];
}

export interface MatchSimulationResult {
  id: string;
  stage: PlayoffStage;
  oversPerInnings: number;
  pitchType: PitchType;
  teamA: FranchiseCode;
  teamB: FranchiseCode;
  tossWinner: FranchiseCode;
  tossDecision: 'bat' | 'bowl';
  innings1: InningsSummary;
  innings2: InningsSummary;
  winner: FranchiseCode | null;
  isTie: boolean;
  resultSummary: string;
}

export interface PointsTableRow {
  teamCode: FranchiseCode;
  played: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  points: number;
  runsScored: number;
  ballsFaced: number;
  runsConceded: number;
  ballsBowled: number;
  netRunRate: number;
}

export interface TournamentFixture {
  id: string;
  matchNumber: number;
  stage: PlayoffStage;
  homeTeam: FranchiseCode;
  awayTeam: FranchiseCode;
  result: MatchSimulationResult | null;
}

export interface PlayerTournamentStat {
  externalRef: string;
  name: string;
  teamCode: FranchiseCode;
  runs: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
  mvpPoints: number;
}

export interface TournamentSnapshot {
  format: 'single_round_robin' | 'double_round_robin';
  oversPerInnings: number;
  fixtures: TournamentFixture[];
  pointsTable: PointsTableRow[];
  orangeCap: PlayerTournamentStat | null;
  purpleCap: PlayerTournamentStat | null;
  mvp: PlayerTournamentStat | null;
  topRunScorers: PlayerTournamentStat[];
  topWicketTakers: PlayerTournamentStat[];
  champion: FranchiseCode | null;
}
