import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CUSTOM_AUCTION_RULES,
  FRANCHISES,
  TOTAL_FRANCHISES,
  getAiTeamCount,
  type AuctionRules,
  type CreateRoomInput,
  type JoinRoomInput,
  type RoomParticipant,
  type RoomSnapshot,
  type RoomStatus,
  type RoomTeamState,
} from '@shared';
import type { AuthUser } from '../auth';
import { generateUniqueRoomCode, sanitizeCustomRoomCode } from './roomCode';

export class RoomError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

interface StoredRoomRecord {
  id: string;
  roomCode: string;
  name: string;
  seasonLabel: string;
  hostUserId: string;
  isPrivate: boolean;
  passwordSalt: string | null;
  passwordHash: string | null;
  status: RoomStatus;
  teamsLocked: boolean;
  rules: AuctionRules;
  participants: RoomParticipant[];
  teams: RoomTeamState[];
  createdAt: string;
  updatedAt: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function buildInitialTeams(): RoomTeamState[] {
  return FRANCHISES.map((f) => ({
    teamId: f.id,
    teamCode: f.code,
    ownershipType: 'available',
    ownerUserId: null,
    ownerDisplayName: null,
    activeController: 'none',
    isLocked: false,
  }));
}

/**
 * Server-side room & lobby store.
 * Persists snapshots to disk when persistencePath is provided so restarts preserve rooms.
 * Designed so PostgreSQL/Supabase repository replaces this cleanly in Phase 5.
 */
export class RoomStore {
  private readonly rooms = new Map<string, StoredRoomRecord>();
  private readonly codeIndex = new Map<string, string>();
  private readonly persistencePath: string | null;

  constructor(persistencePath: string | null = null) {
    this.persistencePath = persistencePath;
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    if (!this.persistencePath || !fs.existsSync(this.persistencePath)) return;
    try {
      const raw = fs.readFileSync(this.persistencePath, 'utf-8');
      const list = JSON.parse(raw) as StoredRoomRecord[];
      for (const room of list) {
        if (room.teams.length !== TOTAL_FRANCHISES) continue;
        this.rooms.set(room.id, room);
        this.codeIndex.set(room.roomCode, room.id);
      }
    } catch {
      // Corrupt or unreadable snapshot is ignored safely rather than crashing startup.
    }
  }

  private persistToDisk(): void {
    if (!this.persistencePath) return;
    const dir = path.dirname(this.persistencePath);
    fs.mkdirSync(dir, { recursive: true });
    const data = JSON.stringify(Array.from(this.rooms.values()), null, 2);
    const tmpPath = `${this.persistencePath}.tmp`;
    fs.writeFileSync(tmpPath, data, 'utf-8');
    fs.renameSync(tmpPath, this.persistencePath);
  }

  private toSnapshot(room: StoredRoomRecord): RoomSnapshot {
    const humanCount = room.participants.length;
    return {
      id: room.id,
      roomCode: room.roomCode,
      name: room.name,
      seasonLabel: room.seasonLabel,
      hostUserId: room.hostUserId,
      isPrivate: room.isPrivate,
      hasPassword: Boolean(room.passwordHash),
      status: room.status,
      teamsLocked: room.teamsLocked,
      rules: { ...room.rules },
      participants: room.participants.map((p) => ({ ...p })),
      teams: room.teams.map((t) => ({ ...t })),
      humanCount,
      aiSlotsCount: getAiTeamCount(humanCount),
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
    };
  }

  private getRoomOrThrow(roomId: string): StoredRoomRecord {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new RoomError('ROOM_NOT_FOUND', 'Room does not exist.', 404);
    }
    return room;
  }

  private ensureMember(room: StoredRoomRecord, userId: string): RoomParticipant {
    const member = room.participants.find((p) => p.userId === userId);
    if (!member) {
      throw new RoomError(
        'ROOM_ACCESS_DENIED',
        'You are not authorized to access this private room.',
        403
      );
    }
    return member;
  }

  private ensureHost(room: StoredRoomRecord, userId: string): void {
    if (room.hostUserId !== userId) {
      throw new RoomError(
        'HOST_ONLY',
        'Only the room host can perform this action.',
        403
      );
    }
  }

  createRoom(host: AuthUser, input: CreateRoomInput): RoomSnapshot {
    const now = new Date().toISOString();
    const existingCodes = new Set(this.codeIndex.keys());
    let roomCode: string;

    if (input.customRoomCode) {
      roomCode = sanitizeCustomRoomCode(input.customRoomCode);
      if (this.codeIndex.has(roomCode)) {
        throw new RoomError(
          'ROOM_CODE_TAKEN',
          `Room code ${roomCode} is already in use. Choose another code.`,
          409
        );
      }
    } else {
      roomCode = generateUniqueRoomCode(existingCodes);
    }

    const rules: AuctionRules = {
      ...DEFAULT_CUSTOM_AUCTION_RULES,
      ...(input.rules ?? {}),
    };
    if (rules.minSquadSize > rules.maxSquadSize) {
      throw new RoomError(
        'INVALID_RULES',
        'Minimum squad size cannot exceed maximum squad size.',
        400
      );
    }
    if (rules.maxOverseasPlayingXI > rules.maxOverseasSquad) {
      throw new RoomError(
        'INVALID_RULES',
        'Overseas limit in Playing XI cannot exceed overseas limit in squad.',
        400
      );
    }

    let passwordSalt: string | null = null;
    let passwordHash: string | null = null;
    if (input.password && input.password.length > 0) {
      passwordSalt = crypto.randomBytes(16).toString('hex');
      passwordHash = hashPassword(input.password, passwordSalt);
    }

    const room: StoredRoomRecord = {
      id: crypto.randomUUID(),
      roomCode,
      name: input.name.trim(),
      seasonLabel: input.seasonLabel?.trim() || '2027 Custom',
      hostUserId: host.userId,
      isPrivate: true,
      passwordSalt,
      passwordHash,
      status: 'lobby',
      teamsLocked: false,
      rules,
      participants: [
        {
          userId: host.userId,
          displayName: host.displayName,
          isHost: true,
          isReady: true,
          connectionStatus: 'connected',
          selectedTeamCode: null,
          lastSeenAt: now,
          reconnectDeadlineAt: null,
        },
      ],
      teams: buildInitialTeams(),
      createdAt: now,
      updatedAt: now,
    };

    this.rooms.set(room.id, room);
    this.codeIndex.set(room.roomCode, room.id);
    this.persistToDisk();
    return this.toSnapshot(room);
  }

  joinRoom(user: AuthUser, input: JoinRoomInput): RoomSnapshot {
    const code = sanitizeCustomRoomCode(input.roomCode);
    const roomId = this.codeIndex.get(code);
    if (!roomId) {
      throw new RoomError(
        'ROOM_NOT_FOUND',
        `No room found with code ${code}.`,
        404
      );
    }

    const room = this.getRoomOrThrow(roomId);
    const now = new Date().toISOString();

    const existing = room.participants.find((p) => p.userId === user.userId);
    if (existing) {
      existing.displayName = user.displayName;
      existing.connectionStatus = 'connected';
      existing.lastSeenAt = now;
      existing.reconnectDeadlineAt = null;
      room.updatedAt = now;
      this.persistToDisk();
      return this.toSnapshot(room);
    }

    if (room.passwordHash && room.passwordSalt) {
      if (!input.password || !verifyPassword(input.password, room.passwordSalt, room.passwordHash)) {
        throw new RoomError(
          'INVALID_ROOM_PASSWORD',
          'Incorrect room password.',
          403
        );
      }
    }

    if (room.participants.length >= TOTAL_FRANCHISES) {
      throw new RoomError(
        'ROOM_FULL',
        `This room already has the maximum of ${TOTAL_FRANCHISES} human managers.`,
        409
      );
    }

    if (room.teamsLocked) {
      throw new RoomError(
        'ROOM_LOCKED',
        'Team selection is already locked and new managers cannot join.',
        409
      );
    }

    room.participants.push({
      userId: user.userId,
      displayName: user.displayName,
      isHost: false,
      isReady: false,
      connectionStatus: 'connected',
      selectedTeamCode: null,
      lastSeenAt: now,
      reconnectDeadlineAt: null,
    });
    room.updatedAt = now;
    this.persistToDisk();
    return this.toSnapshot(room);
  }

  getRoomForMember(roomId: string, userId: string): RoomSnapshot {
    const room = this.getRoomOrThrow(roomId);
    this.ensureMember(room, userId);
    return this.toSnapshot(room);
  }

  updateRules(roomId: string, userId: string, patch: Partial<AuctionRules>): RoomSnapshot {
    const room = this.getRoomOrThrow(roomId);
    this.ensureHost(room, userId);

    if (room.teamsLocked) {
      throw new RoomError(
        'ROOM_LOCKED',
        'Rules cannot be changed after team selection is locked.',
        409
      );
    }

    const nextRules: AuctionRules = { ...room.rules, ...patch };
    if (nextRules.minSquadSize > nextRules.maxSquadSize) {
      throw new RoomError(
        'INVALID_RULES',
        'Minimum squad size cannot exceed maximum squad size.',
        400
      );
    }
    if (nextRules.maxOverseasPlayingXI > nextRules.maxOverseasSquad) {
      throw new RoomError(
        'INVALID_RULES',
        'Overseas limit in Playing XI cannot exceed overseas limit in squad.',
        400
      );
    }

    room.rules = nextRules;
    room.updatedAt = new Date().toISOString();
    this.persistToDisk();
    return this.toSnapshot(room);
  }

  setReady(roomId: string, userId: string, isReady: boolean): RoomSnapshot {
    const room = this.getRoomOrThrow(roomId);
    const member = this.ensureMember(room, userId);
    member.isReady = isReady;
    member.lastSeenAt = new Date().toISOString();
    room.updatedAt = member.lastSeenAt;
    this.persistToDisk();
    return this.toSnapshot(room);
  }

  advanceToTeamSelection(roomId: string, userId: string): RoomSnapshot {
    const room = this.getRoomOrThrow(roomId);
    this.ensureHost(room, userId);
    if (room.status !== 'lobby') {
      throw new RoomError(
        'INVALID_TRANSITION',
        'Can only advance to team selection from the lobby.',
        409
      );
    }
    room.status = 'team_selection';
    room.updatedAt = new Date().toISOString();
    this.persistToDisk();
    return this.toSnapshot(room);
  }

  markConnected(roomId: string, userId: string): RoomSnapshot {
    const room = this.getRoomOrThrow(roomId);
    const member = this.ensureMember(room, userId);
    const now = new Date().toISOString();
    member.connectionStatus = 'connected';
    member.lastSeenAt = now;
    member.reconnectDeadlineAt = null;
    room.updatedAt = now;
    this.persistToDisk();
    return this.toSnapshot(room);
  }

  markDisconnected(roomId: string, userId: string): RoomSnapshot | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const member = room.participants.find((p) => p.userId === userId);
    if (!member) return null;

    const now = new Date();
    const deadline = new Date(
      now.getTime() + room.rules.reconnectTimeoutSeconds * 1000
    );
    member.connectionStatus = 'disconnected';
    member.lastSeenAt = now.toISOString();
    member.reconnectDeadlineAt = deadline.toISOString();
    room.updatedAt = now.toISOString();
    this.persistToDisk();
    return this.toSnapshot(room);
  }
}
