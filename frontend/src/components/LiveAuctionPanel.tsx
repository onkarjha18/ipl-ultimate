import {
  AUCTION_SET_LABELS,
  CAP_STATUS_LABELS,
  DEFAULT_AUCTION_SET_ORDER,
  FRANCHISES,
  ROLE_LABELS,
  countryToFlagEmoji,
  formatLakhsToDisplay,
  getRequiredNextBidLakhs,
  type AuctionSetKey,
  type AuctionSnapshot,
  type RoomSnapshot,
} from '@shared';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Clock,
  Gavel,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { FranchiseCrest } from './FranchiseCrest';

interface LiveAuctionPanelProps {
  room: RoomSnapshot;
  auction: AuctionSnapshot | null;
  currentUserId: string;
  isHost: boolean;
  connected: boolean;
  onStartAuction: (options?: { maxLots?: number; setOrder?: AuctionSetKey[] }) => void;
  onPlaceBid: (lotId: string, amountLakhs: number) => void;
  onRunAiStep: () => void;
  onFinalizeLot: () => void;
  onTogglePause: () => void;
  onReclaimControl: () => void;
}

export function LiveAuctionPanel({
  room,
  auction,
  currentUserId,
  isHost,
  connected,
  onStartAuction,
  onPlaceBid,
  onRunAiStep,
  onFinalizeLot,
  onTogglePause,
  onReclaimControl,
}: LiveAuctionPanelProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [customSetOrder, setCustomSetOrder] = useState<AuctionSetKey[]>([
    ...DEFAULT_AUCTION_SET_ORDER,
  ]);

  function moveSet(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= customSetOrder.length) return;
    const copy = [...customSetOrder];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setCustomSetOrder(copy);
  }

  const myTeam = room.teams.find((t) => t.ownerUserId === currentUserId);
  const myBudget = auction?.teamBudgets.find((b) => b.teamCode === myTeam?.teamCode);
  const lot = auction?.currentLot ?? null;
  const highestFranchise = lot?.highestBidderTeamCode
    ? FRANCHISES.find((f) => f.code === lot.highestBidderTeamCode)
    : null;

  useEffect(() => {
    if (!lot?.bidDeadlineAt || auction?.status === 'paused') {
      setSecondsLeft(0);
      return;
    }
    const tick = () => {
      const diff = Math.max(0, Math.ceil((Date.parse(lot.bidDeadlineAt!) - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [lot?.bidDeadlineAt, auction?.status]);

  if (!auction) {
    return (
      <div className="mt-6 rounded-2xl border border-gold-500/30 bg-stadium-950/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Auction Waiting Room</h2>
            <p className="mt-1 text-sm text-slate-400">
              All 10 franchises are locked. The host can start the live auction across all 12 player
              sets or launch a quick 25-player demo auction.
            </p>
          </div>
          {isHost && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={!connected}
                onClick={() => onStartAuction({ maxLots: 25, setOrder: customSetOrder })}
                className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/15 px-4 py-2.5 text-sm font-semibold text-gold-300 hover:bg-gold-500/25 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                Quick Demo (25 Lots)
              </button>
              <button
                type="button"
                disabled={!connected}
                onClick={() => onStartAuction({ setOrder: customSetOrder })}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-stadium-950 hover:brightness-110 disabled:opacity-50"
              >
                <Gavel className="h-4 w-4" />
                Start Full Live Auction
              </button>
            </div>
          )}
        </div>

        {isHost && (
          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Customize Auction Set Order (12 Sets)
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {customSetOrder.map((setKey, idx) => (
                <div
                  key={setKey}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-stadium-900/70 px-3 py-2 text-xs"
                >
                  <span className="truncate text-slate-200">
                    <strong className="mr-1.5 text-gold-400">{idx + 1}.</strong>
                    {AUCTION_SET_LABELS[setKey]}
                  </span>
                  <div className="ml-2 flex shrink-0 gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSet(idx, -1)}
                      aria-label={`Move ${AUCTION_SET_LABELS[setKey]} up`}
                      className="rounded border border-white/10 p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === customSetOrder.length - 1}
                      onClick={() => moveSet(idx, 1)}
                      aria-label={`Move ${AUCTION_SET_LABELS[setKey]} down`}
                      className="rounded border border-white/10 p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const nextBidLakhs = lot
    ? getRequiredNextBidLakhs(lot.currentBidLakhs, lot.basePriceLakhs)
    : 0;
  const isMyTeamHighest = Boolean(myTeam && lot?.highestBidderTeamCode === myTeam.teamCode);
  const underTakeover = myTeam?.activeController === 'ai';

  return (
    <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
      {underTakeover && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/15 p-4 text-sm text-amber-200">
          <span className="inline-flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-5 w-5" />
            AI temporarily took control of {myTeam?.teamCode} while you were away.
          </span>
          <button
            type="button"
            onClick={onReclaimControl}
            className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-stadium-950"
          >
            Reclaim Human Control
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Auctioneer Main Stage */}
        <div className="rounded-2xl border border-gold-500/30 bg-gradient-to-b from-stadium-900 to-stadium-950 p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gold-500/20 px-3 py-0.5 text-[11px] font-bold uppercase text-gold-300">
                {auction.status.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-400">
                Sold: <strong className="text-white">{auction.soldCount}</strong> &middot; Unsold:{' '}
                <strong className="text-white">{auction.unsoldCount}</strong> &middot; Remaining:{' '}
                <strong className="text-white">{auction.remainingLotsCount}</strong>
              </span>
            </div>

            {lot && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-bold text-white">
                <Clock className="h-3.5 w-3.5 text-gold-400" />
                {auction.status === 'paused' ? 'PAUSED' : `${secondsLeft}s`}
              </div>
            )}
          </div>

          {lot ? (
            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-slate-200">
                  Set: {AUCTION_SET_LABELS[lot.auctionSet]}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                  {CAP_STATUS_LABELS[lot.player.capStatus]}
                </span>
                <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 font-semibold text-sky-300">
                  {ROLE_LABELS[lot.player.primaryRole]}
                </span>
                {lot.roundNumber > 1 && (
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-bold text-amber-300">
                    Unsold Return Round
                  </span>
                )}
              </div>

              <h2 className="mt-3 font-display text-3xl font-bold text-white">
                {countryToFlagEmoji(lot.player.country)} {lot.player.fullName}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {lot.player.country} &middot; Game Rating:{' '}
                <strong className="text-gold-300">{lot.player.overallRating ?? '—'}</strong> &middot;
                Base: <strong className="text-white">{formatLakhsToDisplay(lot.basePriceLakhs)}</strong>{' '}
                {lot.isCustomFallbackBasePrice && (
                  <span className="text-xs text-amber-300">(Custom fallback base price)</span>
                )}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/35 p-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Current Highest Bid
                  </div>
                  <div className="mt-1 font-display text-3xl font-bold text-gold-400">
                    {lot.currentBidLakhs === null
                      ? 'Opening Bid Pending'
                      : formatLakhsToDisplay(lot.currentBidLakhs)}
                  </div>
                </div>

                {highestFranchise ? (
                  <div className="flex items-center gap-3">
                    <FranchiseCrest franchise={highestFranchise} size="md" />
                    <div>
                      <div className="text-xs text-slate-400">Highest Bidder</div>
                      <div className="font-display text-lg font-bold text-white">
                        {highestFranchise.name}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-slate-500">No bids placed yet</div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {myTeam && (
                  <button
                    type="button"
                    disabled={
                      !connected ||
                      auction.status === 'paused' ||
                      isMyTeamHighest ||
                      underTakeover
                    }
                    onClick={() => onPlaceBid(lot.id, nextBidLakhs)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-6 py-3 text-sm font-bold text-stadium-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-50"
                  >
                    <Gavel className="h-4 w-4" />
                    {isMyTeamHighest
                      ? `You Lead (${myTeam.teamCode})`
                      : `Bid ${formatLakhsToDisplay(nextBidLakhs)} (${myTeam.teamCode})`}
                  </button>
                )}

                <button
                  type="button"
                  disabled={!connected || auction.status === 'paused'}
                  onClick={onRunAiStep}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-3 text-sm font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
                >
                  <Bot className="h-4 w-4" />
                  Run AI Bid Step
                </button>

                {isHost && (
                  <>
                    <button
                      type="button"
                      disabled={!connected}
                      onClick={onFinalizeLot}
                      className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                    >
                      {lot.highestBidderTeamCode ? 'Hammer: SOLD' : 'Mark Unsold & Next'}
                    </button>
                    <button
                      type="button"
                      disabled={!connected}
                      onClick={onTogglePause}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5"
                    >
                      {auction.status === 'paused' ? (
                        <>
                          <Play className="h-4 w-4" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause className="h-4 w-4" /> Pause
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              {myBudget && (
                <div className="mt-4 text-xs text-slate-400">
                  Your Purse ({myTeam?.teamCode}):{' '}
                  <strong className="text-gold-300">
                    {formatLakhsToDisplay(myBudget.remainingLakhs)}
                  </strong>{' '}
                  &middot; Squad: <strong className="text-white">{myBudget.squadCount}/{room.rules.maxSquadSize}</strong>{' '}
                  &middot; Overseas:{' '}
                  <strong className="text-white">
                    {myBudget.overseasCount}/{room.rules.maxOverseasSquad}
                  </strong>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-200">
              <strong className="font-display text-lg">Auction Complete!</strong>
              <p className="mt-1 text-sm">
                {auction.soldCount} players sold across 10 franchises. Proceed to Squad Management
                &amp; Playing XI in Phase 8!
              </p>
            </div>
          )}
        </div>

        {/* Live Bid Feed */}
        <div className="rounded-2xl border border-white/10 bg-stadium-950/70 p-5">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
            Recent Bids
          </h3>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {auction.recentBids.length === 0 ? (
              <p className="text-xs text-slate-500">Bids will appear here live.</p>
            ) : (
              auction.recentBids.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{b.teamCode}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        b.source === 'ai'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {b.source}
                    </span>
                  </div>
                  <span className="font-bold text-gold-300">
                    {formatLakhsToDisplay(b.amountLakhs)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* All 10 Franchise Purse Tracker */}
      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
          All 10 Franchise Purses &amp; Squads
        </h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {auction.teamBudgets.map((b) => {
            const f = FRANCHISES.find((x) => x.code === b.teamCode)!;
            const tState = room.teams.find((x) => x.teamCode === b.teamCode);
            return (
              <div
                key={b.teamCode}
                className="rounded-xl border border-white/10 bg-stadium-950/70 p-3"
                style={{ borderTopWidth: '2px', borderTopColor: f.primaryColor }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-white">{b.teamCode}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      tState?.activeController === 'ai'
                        ? 'bg-sky-500/15 text-sky-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {tState?.activeController === 'ai' ? 'AI' : 'Human'}
                  </span>
                </div>
                <div className="mt-1.5 font-display text-base font-bold text-gold-300">
                  {formatLakhsToDisplay(b.remainingLakhs)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  Squad {b.squadCount}/{room.rules.maxSquadSize} &middot; OS {b.overseasCount}/
                  {room.rules.maxOverseasSquad}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
