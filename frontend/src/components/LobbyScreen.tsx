import {
  TOTAL_FRANCHISES,
  type AuctionSetKey,
  type AuctionSnapshot,
  type FranchiseCode,
  type RoomSnapshot,
} from '@shared';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  LogOut,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { createRoomSocket } from '../lib/socket';
import { LiveAuctionPanel } from './LiveAuctionPanel';
import { TeamSelectionPanel } from './TeamSelectionPanel';

interface LobbyScreenProps {
  initialRoom: RoomSnapshot;
  onLeave: () => void;
}

interface SocketAck {
  ok: boolean;
  room?: RoomSnapshot;
  error?: string;
}

export function LobbyScreen({ initialRoom, onLeave }: LobbyScreenProps) {
  const { user } = useAuth();
  const [room, setRoom] = useState<RoomSnapshot>(initialRoom);
  const [auction, setAuction] = useState<AuctionSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function connect() {
      const socket = await createRoomSocket(user!);
      if (!active) {
        socket.disconnect();
        return;
      }
      socketRef.current = socket;

      socket.on('connect', () => {
        setConnected(true);
        socket.emit('room:join', { roomId: initialRoom.id }, (resp: SocketAck) => {
          if (resp?.ok && resp.room) {
            setRoom(resp.room);
          } else if (resp?.error) {
            setFeedback(resp.error);
          }
        });
      });

      socket.on('disconnect', () => {
        setConnected(false);
      });

      socket.on('room:snapshot', (snapshot: RoomSnapshot) => {
        setRoom(snapshot);
      });

      socket.on('team:updated', (payload: { teams: RoomSnapshot['teams'] }) => {
        setRoom((prev) => ({ ...prev, teams: payload.teams }));
      });

      socket.on('auction:snapshot', (snap: AuctionSnapshot) => {
        setAuction(snap);
      });

      socket.on('auction:bid_rejected', (payload: { reason?: string }) => {
        if (payload?.reason) setFeedback(payload.reason);
      });

      socket.on('connect_error', () => {
        setConnected(false);
        setFeedback('Reconnecting to multiplayer server...');
      });
    }

    void connect();

    return () => {
      active = false;
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [initialRoom.id, user]);

  const me = room.participants.find((p) => p.userId === user?.id);
  const isHost = user?.id === room.hostUserId;
  const allReady = room.participants.every((p) => p.isReady);

  function handleCopyCode() {
    void navigator.clipboard.writeText(room.roomCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function handleToggleReady() {
    if (!socketRef.current || !me) return;
    setFeedback(null);
    socketRef.current.emit(
      'participant:ready',
      { roomId: room.id, isReady: !me.isReady },
      (resp: SocketAck) => {
        if (!resp?.ok && resp?.error) {
          setFeedback(resp.error);
        }
      }
    );
  }

  function handleAdvanceToTeamSelection() {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit(
      'host:advance_to_team_selection',
      { roomId: room.id },
      (resp: SocketAck) => {
        if (!resp?.ok && resp?.error) {
          setFeedback(resp.error);
        }
      }
    );
  }

  function handleSelectTeam(teamCode: FranchiseCode) {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit(
      'team:select',
      { roomId: room.id, teamCode },
      (resp: SocketAck) => {
        if (!resp?.ok && resp?.error) {
          setFeedback(resp.error);
        }
      }
    );
  }

  function handleLockTeams() {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit(
      'host:lock_teams',
      { roomId: room.id },
      (resp: SocketAck) => {
        if (!resp?.ok && resp?.error) {
          setFeedback(resp.error);
        }
      }
    );
  }

  function handleStartAuction(options?: { maxLots?: number; setOrder?: AuctionSetKey[] }) {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit(
      'host:start_auction',
      {
        roomId: room.id,
        maxLots: options?.maxLots,
        setOrder: options?.setOrder,
      },
      (resp: SocketAck) => {
        if (!resp?.ok && resp?.error) setFeedback(resp.error);
      }
    );
  }

  function handlePlaceBid(lotId: string, amountLakhs: number) {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit(
      'auction:bid',
      { roomId: room.id, lotId, amountLakhs },
      (resp: SocketAck) => {
        if (!resp?.ok && resp?.error) setFeedback(resp.error);
      }
    );
  }

  function handleRunAiStep() {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit('auction:ai_step', { roomId: room.id }, (resp: SocketAck) => {
      if (!resp?.ok && resp?.error) setFeedback(resp.error);
    });
  }

  function handleFinalizeLot() {
    if (!socketRef.current) return;
    setFeedback(null);
    socketRef.current.emit('host:finalize_lot', { roomId: room.id }, (resp: SocketAck) => {
      if (!resp?.ok && resp?.error) setFeedback(resp.error);
    });
  }

  function handleTogglePause() {
    if (!socketRef.current) return;
    socketRef.current.emit('host:pause_auction', { roomId: room.id }, (resp: SocketAck) => {
      if (!resp?.ok && resp?.error) setFeedback(resp.error);
    });
  }

  function handleReclaimControl() {
    if (!socketRef.current) return;
    socketRef.current.emit('room:reclaim_control', { roomId: room.id }, (resp: SocketAck) => {
      if (!resp?.ok && resp?.error) setFeedback(resp.error);
    });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="stadium-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-400">
                {room.status.replace('_', ' ')}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  connected
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {connected ? 'Live Sync' : 'Connecting...'}
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold text-white">{room.name}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {room.seasonLabel} &middot; Purse Rs {(room.rules.startingPurseLakhs / 100).toFixed(0)}{' '}
              Cr &middot; {room.rules.reconnectTimeoutSeconds}s reconnect timer
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/10 px-4 py-2 font-display text-lg font-bold tracking-widest text-gold-300 transition hover:bg-gold-500/20"
            >
              {room.roomCode}
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onLeave}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave Lobby View
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
              <Users className="h-4 w-4 text-emerald-400" />
              Human Managers
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {room.humanCount} / {TOTAL_FRANCHISES}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
              <Bot className="h-4 w-4 text-sky-400" />
              AI Franchises After Lock
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-sky-300">
              {room.aiSlotsCount}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
              <CheckCircle2 className="h-4 w-4 text-gold-400" />
              Readiness
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {room.participants.filter((p) => p.isReady).length} / {room.humanCount} Ready
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="font-display text-lg font-bold text-white">Connected Managers</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {room.participants.map((p) => (
              <div
                key={p.userId}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-stadium-950/60 px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2 font-semibold text-white">
                    {p.displayName}
                    {p.isHost && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-300">
                        <Crown className="h-3 w-3" />
                        Host
                      </span>
                    )}
                    {p.userId === user?.id && (
                      <span className="text-[11px] font-normal text-slate-400">(You)</span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {p.connectionStatus === 'connected'
                      ? 'Online'
                      : `Disconnected (${p.connectionStatus})`}
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    p.isReady
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-slate-500/15 text-slate-300'
                  }`}
                >
                  {p.isReady ? 'Ready' : 'Waiting'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {feedback && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            {feedback}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={handleToggleReady}
            disabled={!connected}
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            {me?.isReady ? 'Mark Not Ready' : 'Mark Ready'}
          </button>

          {isHost && room.status === 'lobby' && (
            <button
              type="button"
              onClick={handleAdvanceToTeamSelection}
              disabled={!connected || !allReady}
              className="rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-stadium-950 transition hover:brightness-110 disabled:opacity-50"
            >
              Open Team Selection
            </button>
          )}
        </div>

        {(room.status === 'team_selection' || room.status === 'auction_waiting' || room.teamsLocked) &&
          user && (
            <TeamSelectionPanel
              room={room}
              currentUserId={user.id}
              isHost={isHost}
              connected={connected}
              onSelectTeam={handleSelectTeam}
              onLockTeams={handleLockTeams}
            />
          )}

        {room.teamsLocked && user && (
          <LiveAuctionPanel
            room={room}
            auction={auction}
            currentUserId={user.id}
            isHost={isHost}
            connected={connected}
            onStartAuction={handleStartAuction}
            onPlaceBid={handlePlaceBid}
            onRunAiStep={handleRunAiStep}
            onFinalizeLot={handleFinalizeLot}
            onTogglePause={handleTogglePause}
            onReclaimControl={handleReclaimControl}
          />
        )}
      </div>
    </div>
  );
}
