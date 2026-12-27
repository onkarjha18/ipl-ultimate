import http from 'node:http';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { Server as SocketIOServer } from 'socket.io';
import { FRANCHISES, TOTAL_FRANCHISES } from '@shared';
import {
  requireAuth,
  resolveLocalDevUser,
  verifyBearerToken,
  type AuthUser,
} from './auth';
import { config } from './config';
import { logger } from './logger';
import { RoomError, RoomStore } from './rooms/roomStore';
import { PlayerStore } from './players/playerStore';
import { AuctionEngine } from './auction/auctionEngine';
import { buildAiPlayingXI } from './squad/squadManager';
import { runCompleteTournament } from './tournament/tournamentEngine';
import type { AuctionSetKey, AvailabilityStatus, PlayerFilterQuery, PlayerRole } from '@shared';
import {
  auctionRulesPatchSchema,
  createRoomSchema,
  joinRoomSchema,
  selectTeamSchema,
  socketReadySchema,
  socketRoomJoinSchema,
  socketSelectTeamSchema,
} from './rooms/validation';

export function createServer(
  roomStore?: RoomStore,
  playerStore?: PlayerStore,
  auctionEngine?: AuctionEngine
) {
  const store = roomStore ?? new RoomStore(config.roomPersistencePath);
  const players = playerStore ?? new PlayerStore();
  const auctions = auctionEngine ?? new AuctionEngine();
  const app = express();

  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'ipl-ultimate-backend',
      authMode: config.isSupabaseConfigured ? 'supabase' : 'local_dev',
      totalFranchises: TOTAL_FRANCHISES,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/teams', (_req: Request, res: Response) => {
    res.json({ teams: FRANCHISES });
  });

  app.get('/api/seasons', (_req: Request, res: Response) => {
    res.json({ seasons: players.listSeasons() });
  });

  app.get('/api/seasons/:seasonId/players', (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = req.query;
      const filter: PlayerFilterQuery = {
        search: typeof q.search === 'string' ? q.search : undefined,
        segment: typeof q.segment === 'string' ? (q.segment as PlayerFilterQuery['segment']) : 'all',
        country: typeof q.country === 'string' ? q.country : undefined,
        role: typeof q.role === 'string' && q.role !== 'all' ? (q.role as PlayerRole) : undefined,
        bowlingSubtype:
          q.bowlingSubtype === 'fast' || q.bowlingSubtype === 'spin'
            ? q.bowlingSubtype
            : undefined,
        auctionSet:
          typeof q.auctionSet === 'string' && q.auctionSet !== 'all'
            ? (q.auctionSet as AuctionSetKey)
            : undefined,
        availability:
          typeof q.availability === 'string' && q.availability !== 'all'
            ? (q.availability as AvailabilityStatus)
            : undefined,
        minBasePriceLakhs:
          typeof q.minBasePriceLakhs === 'string' && q.minBasePriceLakhs !== ''
            ? Number(q.minBasePriceLakhs)
            : undefined,
        maxBasePriceLakhs:
          typeof q.maxBasePriceLakhs === 'string' && q.maxBasePriceLakhs !== ''
            ? Number(q.maxBasePriceLakhs)
            : undefined,
        minRating:
          typeof q.minRating === 'string' && q.minRating !== ''
            ? Number(q.minRating)
            : undefined,
        maxRating:
          typeof q.maxRating === 'string' && q.maxRating !== ''
            ? Number(q.maxRating)
            : undefined,
        page: typeof q.page === 'string' ? Number(q.page) : 1,
        pageSize: typeof q.pageSize === 'string' ? Number(q.pageSize) : 24,
      };
      res.json(players.queryPlayers(req.params.seasonId, filter));
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/players/:playerId', (req: Request, res: Response) => {
    const found = players.getPlayerById(req.params.playerId);
    if (!found) {
      res.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player not found.' } });
      return;
    }
    res.json({ player: found });
  });

  app.post('/api/admin/players/import', requireAuth, (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as {
        seasonId?: string;
        format?: 'csv' | 'json';
        payload?: string | unknown;
        mode?: 'skip_duplicates' | 'update_existing';
      };
      if (!body.seasonId || (body.format !== 'csv' && body.format !== 'json')) {
        res.status(400).json({
          error: {
            code: 'INVALID_IMPORT',
            message: 'Provide seasonId and format (csv or json).',
          },
        });
        return;
      }
      const report = players.importPlayers(
        body.seasonId,
        body.format,
        body.payload,
        body.mode ?? 'skip_duplicates'
      );
      res.json({ report });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms', requireAuth, (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = createRoomSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message ?? 'Invalid room data.',
          },
        });
        return;
      }
      const snapshot = store.createRoom(req.authUser!, parsed.data);
      logger.info('room.created', {
        roomId: snapshot.id,
        roomCode: snapshot.roomCode,
        hostUserId: req.authUser!.userId,
      });
      res.status(201).json({ room: snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/join', requireAuth, (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = joinRoomSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message ?? 'Invalid join request.',
          },
        });
        return;
      }
      const snapshot = store.joinRoom(req.authUser!, parsed.data);
      logger.info('room.joined', {
        roomId: snapshot.id,
        roomCode: snapshot.roomCode,
        userId: req.authUser!.userId,
      });
      io.to(`room:${snapshot.id}`).emit('room:snapshot', snapshot);
      res.json({ room: snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.get(
    '/api/rooms/:roomId',
    requireAuth,
    (req: Request, res: Response, next: NextFunction) => {
      try {
        const snapshot = store.getRoomForMember(req.params.roomId, req.authUser!.userId);
        res.json({ room: snapshot });
      } catch (err) {
        next(err);
      }
    }
  );

  app.patch(
    '/api/rooms/:roomId/rules',
    requireAuth,
    (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = auctionRulesPatchSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: parsed.error.issues[0]?.message ?? 'Invalid rules update.',
            },
          });
          return;
        }
        const snapshot = store.updateRules(
          req.params.roomId,
          req.authUser!.userId,
          parsed.data
        );
        io.to(`room:${snapshot.id}`).emit('room:snapshot', snapshot);
        res.json({ room: snapshot });
      } catch (err) {
        next(err);
      }
    }
  );

  app.post(
    '/api/rooms/:roomId/select-team',
    requireAuth,
    (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = selectTeamSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Select a valid franchise code.',
            },
          });
          return;
        }
        const snapshot = store.selectTeam(
          req.params.roomId,
          req.authUser!.userId,
          parsed.data.teamCode
        );
        io.to(`room:${snapshot.id}`).emit('team:updated', { teams: snapshot.teams });
        io.to(`room:${snapshot.id}`).emit('room:snapshot', snapshot);
        res.json({ room: snapshot });
      } catch (err) {
        next(err);
      }
    }
  );

  app.post(
    '/api/rooms/:roomId/lock-teams',
    requireAuth,
    (req: Request, res: Response, next: NextFunction) => {
      try {
        const snapshot = store.lockTeamsAndAssignAI(
          req.params.roomId,
          req.authUser!.userId
        );
        io.to(`room:${snapshot.id}`).emit('team:updated', { teams: snapshot.teams });
        io.to(`room:${snapshot.id}`).emit('room:snapshot', snapshot);
        res.json({ room: snapshot });
      } catch (err) {
        next(err);
      }
    }
  );

  app.get(
    '/api/rooms/:roomId/auction',
    requireAuth,
    (req: Request, res: Response, next: NextFunction) => {
      try {
        store.getRoomForMember(req.params.roomId, req.authUser!.userId);
        res.json({ auction: auctions.getSnapshot(req.params.roomId) });
      } catch (err) {
        next(err);
      }
    }
  );

  app.post('/api/tournament/demo-simulate', (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = (req.body ?? {}) as {
        format?: 'single_round_robin' | 'double_round_robin';
        oversPerInnings?: number;
        seed?: number;
      };
      const allPlayers = players.getAllSeasonPlayers('season-2027');
      const indian = allPlayers.filter((p) => p.isIndian);
      const overseas = allPlayers.filter((p) => !p.isIndian);

      // Deal balanced 15-player sample squads across all 10 franchises so demo season runs immediately
      const teamXIs = FRANCHISES.map((f, idx) => {
        const squad = [
          ...indian.filter((_, i) => i % 10 === idx).slice(0, 10),
          ...overseas.filter((_, i) => i % 10 === idx).slice(0, 5),
        ];
        return buildAiPlayingXI(f.code, squad, 4);
      });

      const snapshot = runCompleteTournament(
        teamXIs,
        body.format === 'double_round_robin' ? 'double_round_robin' : 'single_round_robin',
        Math.max(1, Math.min(20, Number(body.oversPerInnings ?? 20))),
        typeof body.seed === 'number' ? Math.round(body.seed) : Math.floor(Math.random() * 100000)
      );
      res.json({ tournament: snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/matches/demo/godot-bundle', (req: Request, res: Response, next: NextFunction) => {
    try {
      const overs = Math.max(1, Math.min(20, Number(req.query.overs ?? 1)));
      const pitchType =
        req.query.pitch === 'flat' || req.query.pitch === 'pace' || req.query.pitch === 'spin'
          ? req.query.pitch
          : 'balanced';

      const allPlayers = players.getAllSeasonPlayers('season-2027');
      const indian = allPlayers.filter((p) => p.isIndian);
      const overseas = allPlayers.filter((p) => !p.isIndian);

      const homeXI = buildAiPlayingXI(
        FRANCHISES[0].code,
        [...indian.slice(0, 10), ...overseas.slice(0, 5)],
        4
      );
      const awayXI = buildAiPlayingXI(
        FRANCHISES[1].code,
        [...indian.slice(10, 20), ...overseas.slice(5, 10)],
        4
      );

      res.json({
        matchId: 'demo-godot-match',
        mode: 'manual_3d',
        oversPerInnings: overs,
        source: 'live_backend',
        venue: {
          name: 'Original Floodlit Stadium',
          pitchType,
        },
        teams: {
          home: {
            code: FRANCHISES[0].code,
            name: FRANCHISES[0].name,
            primaryColor: FRANCHISES[0].primaryColor,
            secondaryColor: FRANCHISES[0].secondaryColor,
            playingXI: homeXI.playingXI.map((p) => ({
              externalRef: p.externalRef,
              name: p.fullName,
              role: p.primaryRole,
              battingRating: p.battingRating,
              bowlingRating: p.bowlingRating,
              fieldingRating: p.fieldingRating,
            })),
          },
          away: {
            code: FRANCHISES[1].code,
            name: FRANCHISES[1].name,
            primaryColor: FRANCHISES[1].primaryColor,
            secondaryColor: FRANCHISES[1].secondaryColor,
            playingXI: awayXI.playingXI.map((p) => ({
              externalRef: p.externalRef,
              name: p.fullName,
              role: p.primaryRole,
              battingRating: p.battingRating,
              bowlingRating: p.bowlingRating,
              fieldingRating: p.fieldingRating,
            })),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // Centralized error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof RoomError) {
      res.status(err.statusCode).json({
        error: { code: err.code, message: err.message },
      });
      return;
    }
    logger.error('server.unhandled_error', {
      message: err instanceof Error ? err.message : 'Unknown error',
    });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unexpected server error occurred.',
      },
    });
  });

  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: config.clientOrigin,
      credentials: true,
    },
  });

  // Authenticate every WebSocket connection before allowing room events.
  io.use(async (socket, next) => {
    try {
      const auth = socket.handshake.auth as Record<string, unknown>;
      let user: AuthUser | null = null;
      if (config.isSupabaseConfigured) {
        const token = typeof auth.token === 'string' ? auth.token : undefined;
        user = await verifyBearerToken(token);
      } else {
        user = resolveLocalDevUser(
          typeof auth.devUserId === 'string' ? auth.devUserId : undefined,
          typeof auth.devDisplayName === 'string' ? auth.devDisplayName : undefined
        );
      }
      if (!user) {
        next(new Error('UNAUTHORIZED'));
        return;
      }
      socket.data.user = user;
      socket.data.joinedRooms = new Set<string>();
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as AuthUser;
    const joinedRooms = socket.data.joinedRooms as Set<string>;
    logger.info('socket.connected', { socketId: socket.id, userId: user.userId });

    socket.on('room:join', (payload: unknown, ack?: (resp: unknown) => void) => {
      const parsed = socketRoomJoinSchema.safeParse(payload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid room ID.' });
        return;
      }
      try {
        const { roomId } = parsed.data;
        const snapshot = store.markConnected(roomId, user.userId);
        void socket.join(`room:${roomId}`);
        joinedRooms.add(roomId);
        io.to(`room:${roomId}`).emit('room:snapshot', snapshot);
        ack?.({ ok: true, room: snapshot });
      } catch (err) {
        const message = err instanceof RoomError ? err.message : 'Unable to join room.';
        ack?.({ ok: false, error: message });
      }
    });

    socket.on('participant:ready', (payload: unknown, ack?: (resp: unknown) => void) => {
      const parsed = socketReadySchema.safeParse(payload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid ready update.' });
        return;
      }
      try {
        const snapshot = store.setReady(
          parsed.data.roomId,
          user.userId,
          parsed.data.isReady
        );
        io.to(`room:${parsed.data.roomId}`).emit('room:snapshot', snapshot);
        ack?.({ ok: true, room: snapshot });
      } catch (err) {
        const message = err instanceof RoomError ? err.message : 'Unable to update ready status.';
        ack?.({ ok: false, error: message });
      }
    });

    socket.on(
      'host:advance_to_team_selection',
      (payload: unknown, ack?: (resp: unknown) => void) => {
        const parsed = socketRoomJoinSchema.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, error: 'Invalid room ID.' });
          return;
        }
        try {
          const snapshot = store.advanceToTeamSelection(parsed.data.roomId, user.userId);
          io.to(`room:${parsed.data.roomId}`).emit('room:snapshot', snapshot);
          ack?.({ ok: true, room: snapshot });
        } catch (err) {
          const message =
            err instanceof RoomError ? err.message : 'Unable to advance room.';
          ack?.({ ok: false, error: message });
        }
      }
    );

    socket.on('team:select', (payload: unknown, ack?: (resp: unknown) => void) => {
      const parsed = socketSelectTeamSchema.safeParse(payload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid team selection request.' });
        return;
      }
      try {
        const snapshot = store.selectTeam(
          parsed.data.roomId,
          user.userId,
          parsed.data.teamCode
        );
        io.to(`room:${parsed.data.roomId}`).emit('team:updated', {
          teams: snapshot.teams,
        });
        io.to(`room:${parsed.data.roomId}`).emit('room:snapshot', snapshot);
        ack?.({ ok: true, room: snapshot });
      } catch (err) {
        const message =
          err instanceof RoomError ? err.message : 'Unable to select franchise.';
        ack?.({ ok: false, error: message });
      }
    });

    socket.on('host:lock_teams', (payload: unknown, ack?: (resp: unknown) => void) => {
      const parsed = socketRoomJoinSchema.safeParse(payload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid room ID.' });
        return;
      }
      try {
        const snapshot = store.lockTeamsAndAssignAI(parsed.data.roomId, user.userId);
        io.to(`room:${parsed.data.roomId}`).emit('team:updated', {
          teams: snapshot.teams,
        });
        io.to(`room:${parsed.data.roomId}`).emit('room:snapshot', snapshot);
        ack?.({ ok: true, room: snapshot });
      } catch (err) {
        const message =
          err instanceof RoomError ? err.message : 'Unable to lock teams.';
        ack?.({ ok: false, error: message });
      }
    });

    socket.on(
      'host:start_auction',
      (
        payload: { roomId?: string; setOrder?: AuctionSetKey[]; maxLots?: number },
        ack?: (resp: unknown) => void
      ) => {
        if (!payload?.roomId) {
          ack?.({ ok: false, error: 'Invalid room ID.' });
          return;
        }
        try {
          const room = store.getRoomForMember(payload.roomId, user.userId);
          if (room.hostUserId !== user.userId) {
            ack?.({ ok: false, error: 'Only the host can start the auction.' });
            return;
          }
          const seasonPlayers = players.getAllSeasonPlayers('season-2027');
          const auctionSnap = auctions.startAuction(
            room,
            seasonPlayers,
            payload.setOrder,
            payload.maxLots
          );
          const updatedRoom = store.setRoomStatus(room.id, 'auction_live');
          io.to(`room:${room.id}`).emit('room:snapshot', updatedRoom);
          io.to(`room:${room.id}`).emit('auction:snapshot', auctionSnap);
          ack?.({ ok: true, auction: auctionSnap, room: updatedRoom });
        } catch (err) {
          const message =
            err instanceof RoomError ? err.message : 'Unable to start auction.';
          ack?.({ ok: false, error: message });
        }
      }
    );

    socket.on(
      'auction:bid',
      (
        payload: { roomId?: string; lotId?: string; amountLakhs?: number },
        ack?: (resp: unknown) => void
      ) => {
        if (
          !payload?.roomId ||
          !payload?.lotId ||
          typeof payload.amountLakhs !== 'number'
        ) {
          ack?.({ ok: false, error: 'Invalid bid payload.' });
          return;
        }
        try {
          const room = store.getRoomForMember(payload.roomId, user.userId);
          const ownedTeam = room.teams.find((t) => t.ownerUserId === user.userId);
          if (!ownedTeam) {
            ack?.({ ok: false, error: 'You do not own a franchise in this room.' });
            return;
          }
          const auctionSnap = auctions.placeBid(
            room,
            ownedTeam.teamCode,
            payload.lotId,
            Math.round(payload.amountLakhs),
            'human'
          );
          io.to(`room:${room.id}`).emit('auction:snapshot', auctionSnap);
          ack?.({ ok: true, auction: auctionSnap });
        } catch (err) {
          const message = err instanceof RoomError ? err.message : 'Bid rejected.';
          socket.emit('auction:bid_rejected', { lotId: payload.lotId, reason: message });
          ack?.({ ok: false, error: message });
        }
      }
    );

    socket.on('auction:ai_step', (payload: unknown, ack?: (resp: unknown) => void) => {
      const parsed = socketRoomJoinSchema.safeParse(payload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid room ID.' });
        return;
      }
      try {
        const room = store.getRoomForMember(parsed.data.roomId, user.userId);
        const result = auctions.runAiBiddingStep(room);
        io.to(`room:${room.id}`).emit('auction:snapshot', result.snapshot);
        ack?.({ ok: true, ...result });
      } catch (err) {
        const message = err instanceof RoomError ? err.message : 'AI step failed.';
        ack?.({ ok: false, error: message });
      }
    });

    socket.on(
      'host:finalize_lot',
      (payload: unknown, ack?: (resp: unknown) => void) => {
        const parsed = socketRoomJoinSchema.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, error: 'Invalid room ID.' });
          return;
        }
        try {
          const room = store.getRoomForMember(parsed.data.roomId, user.userId);
          if (room.hostUserId !== user.userId) {
            ack?.({ ok: false, error: 'Only the host can finalize a lot.' });
            return;
          }
          const auctionSnap = auctions.finalizeCurrentLot(room);
          if (auctionSnap.status === 'completed') {
            const updatedRoom = store.setRoomStatus(room.id, 'squad_management');
            io.to(`room:${room.id}`).emit('room:snapshot', updatedRoom);
          }
          io.to(`room:${room.id}`).emit('auction:snapshot', auctionSnap);
          ack?.({ ok: true, auction: auctionSnap });
        } catch (err) {
          const message =
            err instanceof RoomError ? err.message : 'Unable to finalize lot.';
          ack?.({ ok: false, error: message });
        }
      }
    );

    socket.on(
      'host:pause_auction',
      (payload: unknown, ack?: (resp: unknown) => void) => {
        const parsed = socketRoomJoinSchema.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, error: 'Invalid room ID.' });
          return;
        }
        try {
          const room = store.getRoomForMember(parsed.data.roomId, user.userId);
          if (room.hostUserId !== user.userId) {
            ack?.({ ok: false, error: 'Only the host can pause/resume the auction.' });
            return;
          }
          const auctionSnap = auctions.togglePause(room.id);
          io.to(`room:${room.id}`).emit('auction:snapshot', auctionSnap);
          ack?.({ ok: true, auction: auctionSnap });
        } catch (err) {
          const message =
            err instanceof RoomError ? err.message : 'Unable to toggle pause.';
          ack?.({ ok: false, error: message });
        }
      }
    );

    socket.on(
      'room:reclaim_control',
      (payload: unknown, ack?: (resp: unknown) => void) => {
        const parsed = socketRoomJoinSchema.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, error: 'Invalid room ID.' });
          return;
        }
        try {
          const result = store.reclaimHumanControl(parsed.data.roomId, user.userId);
          auctions.markTemporaryTakeover(result.snapshot.id, result.teamCode, false);
          io.to(`room:${result.snapshot.id}`).emit('room:snapshot', result.snapshot);
          const aSnap = auctions.getSnapshot(result.snapshot.id);
          if (aSnap) io.to(`room:${result.snapshot.id}`).emit('auction:snapshot', aSnap);
          ack?.({ ok: true, room: result.snapshot, auction: aSnap });
        } catch (err) {
          const message =
            err instanceof RoomError ? err.message : 'Unable to reclaim control.';
          ack?.({ ok: false, error: message });
        }
      }
    );

    socket.on('disconnect', () => {
      logger.info('socket.disconnected', { socketId: socket.id, userId: user.userId });
      for (const roomId of joinedRooms) {
        const snapshot = store.markDisconnected(roomId, user.userId);
        if (snapshot) {
          io.to(`room:${roomId}`).emit('room:snapshot', snapshot);
        }
      }
    });
  });

  return { app, httpServer, io, store };
}
