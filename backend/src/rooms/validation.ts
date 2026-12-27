import { z } from 'zod';
import { isValidRoomCode } from '@shared';

export const auctionRulesPatchSchema = z
  .object({
    label: z.string().min(2).max(80).optional(),
    startingPurseLakhs: z.number().int().min(1000).max(50000).optional(),
    minSquadSize: z.number().int().min(11).max(25).optional(),
    maxSquadSize: z.number().int().min(11).max(30).optional(),
    maxOverseasSquad: z.number().int().min(0).max(12).optional(),
    maxOverseasPlayingXI: z.number().int().min(0).max(11).optional(),
    bidTimerSeconds: z.number().int().min(5).max(60).optional(),
    reconnectTimeoutSeconds: z.number().int().min(15).max(300).optional(),
    enableRetention: z.boolean().optional(),
    enableRtm: z.boolean().optional(),
    enableUnsoldRounds: z.boolean().optional(),
  })
  .strict();

export const createRoomSchema = z.object({
  name: z.string().trim().min(2, 'Room name must be at least 2 characters.').max(60),
  seasonLabel: z.string().trim().min(2).max(24).optional(),
  customRoomCode: z
    .string()
    .trim()
    .refine(isValidRoomCode, 'Room code must be 4–12 letters or numbers.')
    .optional(),
  password: z.string().min(4, 'Room password must be at least 4 characters.').max(64).optional(),
  rules: auctionRulesPatchSchema.optional(),
});

export const joinRoomSchema = z.object({
  roomCode: z.string().trim().refine(isValidRoomCode, 'Enter a valid 4–12 character room code.'),
  password: z.string().max(64).optional(),
});

export const socketRoomJoinSchema = z.object({
  roomId: z.string().uuid(),
});

export const socketReadySchema = z.object({
  roomId: z.string().uuid(),
  isReady: z.boolean(),
});

export const franchiseCodeSchema = z.enum([
  'CSK',
  'MI',
  'RCB',
  'KKR',
  'SRH',
  'RR',
  'DC',
  'PBKS',
  'GT',
  'LSG',
]);

export const selectTeamSchema = z.object({
  teamCode: franchiseCodeSchema,
});

export const socketSelectTeamSchema = z.object({
  roomId: z.string().uuid(),
  teamCode: franchiseCodeSchema,
});
