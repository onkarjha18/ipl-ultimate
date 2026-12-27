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
import {
  auctionRulesPatchSchema,
  createRoomSchema,
  joinRoomSchema,
  selectTeamSchema,
  socketReadySchema,
  socketRoomJoinSchema,
  socketSelectTeamSchema,
} from './rooms/validation';

export function createServer(roomStore?: RoomStore) {
  const store = roomStore ?? new RoomStore(config.roomPersistencePath);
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
