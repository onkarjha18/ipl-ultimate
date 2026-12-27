import type {
  AiStrategyCode,
  AuctionRules,
  ControllerMode,
  OwnershipType,
  RoomStatus,
} from './types';
import type { FranchiseCode } from './franchises';

export type ConnectionStatus = 'connected' | 'disconnected' | 'ai_takeover';

export interface RoomParticipant {
  userId: string;
  displayName: string;
  isHost: boolean;
  isReady: boolean;
  connectionStatus: ConnectionStatus;
  selectedTeamCode: FranchiseCode | null;
  lastSeenAt: string;
  reconnectDeadlineAt: string | null;
}

export interface RoomTeamState {
  teamId: number;
  teamCode: FranchiseCode;
  ownershipType: OwnershipType;
  ownerUserId: string | null;
  ownerDisplayName: string | null;
  activeController: ControllerMode;
  aiStrategy: AiStrategyCode | null;
  aiManagerName: string | null;
  isLocked: boolean;
}

export interface RoomSnapshot {
  id: string;
  roomCode: string;
  name: string;
  seasonLabel: string;
  hostUserId: string;
  isPrivate: boolean;
  hasPassword: boolean;
  status: RoomStatus;
  teamsLocked: boolean;
  rules: AuctionRules;
  participants: RoomParticipant[];
  teams: RoomTeamState[];
  humanCount: number;
  aiSlotsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoomInput {
  name: string;
  seasonLabel?: string;
  customRoomCode?: string;
  password?: string;
  rules?: Partial<AuctionRules>;
}

export interface JoinRoomInput {
  roomCode: string;
  password?: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export function normalizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidRoomCode(raw: string): boolean {
  const code = normalizeRoomCode(raw);
  return code.length >= 4 && code.length <= 12;
}
