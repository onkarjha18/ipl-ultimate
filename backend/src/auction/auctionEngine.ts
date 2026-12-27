import crypto from 'node:crypto';
import {
  DEFAULT_AUCTION_SET_ORDER,
  deriveCustomFallbackBasePriceLakhs,
  getRequiredNextBidLakhs,
  type AuctionBidRecord,
  type AuctionLotSnapshot,
  type AuctionSnapshot,
  type AuctionStatus,
  type AuctionSetKey,
  type BidSource,
  type FranchiseCode,
  type PlayerRecord,
  type RoomSnapshot,
  type SquadPlayerEntry,
  type TakeoverLogEntry,
  type TeamAuctionBudget,
} from '@shared';
import { countRemainingSupplyByRole, evaluateAiBid } from '../ai/aiAuctionManager';
import { RoomError } from '../rooms/roomStore';

interface InternalAuctionState {
  roomId: string;
  status: AuctionStatus;
  setOrder: AuctionSetKey[];
  queue: AuctionLotSnapshot[];
  currentLot: AuctionLotSnapshot | null;
  unsoldQueue: AuctionLotSnapshot[];
  soldHistory: AuctionLotSnapshot[];
  bids: AuctionBidRecord[];
  budgets: Map<FranchiseCode, TeamAuctionBudget>;
  purchasedPlayerRefs: Set<string>;
  takeoverLogs: TakeoverLogEntry[];
}

export class AuctionEngine {
  private readonly auctions = new Map<string, InternalAuctionState>();

  private getOrThrow(roomId: string): InternalAuctionState {
    const state = this.auctions.get(roomId);
    if (!state) {
      throw new RoomError('AUCTION_NOT_INITIALIZED', 'Auction has not been started for this room.', 404);
    }
    return state;
  }

  private toSnapshot(state: InternalAuctionState): AuctionSnapshot {
    return {
      roomId: state.roomId,
      status: state.status,
      setOrder: [...state.setOrder],
      currentLot: state.currentLot ? { ...state.currentLot } : null,
      remainingLotsCount: state.queue.length + (state.status === 'unsold_round' ? 0 : state.unsoldQueue.length),
      soldCount: state.soldHistory.length,
      unsoldCount: state.unsoldQueue.length,
      recentBids: state.bids.slice(0, 20),
      soldHistory: state.soldHistory.slice(0, 30),
      teamBudgets: Array.from(state.budgets.values()).map((b) => ({
        ...b,
        squad: b.squad.map((s) => ({ ...s })),
      })),
      takeoverLogs: state.takeoverLogs.slice(0, 25),
    };
  }

  startAuction(
    room: RoomSnapshot,
    seasonPlayers: readonly PlayerRecord[],
    customSetOrder?: AuctionSetKey[],
    maxLots?: number
  ): AuctionSnapshot {
    if (!room.teamsLocked) {
      throw new RoomError(
        'TEAMS_NOT_LOCKED',
        'Lock team selection and assign AI managers before starting the auction.',
        409
      );
    }

    const setOrder = customSetOrder && customSetOrder.length > 0
      ? customSetOrder
      : [...DEFAULT_AUCTION_SET_ORDER];

    const budgets = new Map<FranchiseCode, TeamAuctionBudget>();
    for (const t of room.teams) {
      budgets.set(t.teamCode, {
        teamCode: t.teamCode,
        startingPurseLakhs: room.rules.startingPurseLakhs,
        spentLakhs: 0,
        remainingLakhs: room.rules.startingPurseLakhs,
        squadCount: 0,
        overseasCount: 0,
        wicketkeeperCount: 0,
        batterCount: 0,
        bowlerCount: 0,
        allRounderCount: 0,
        aiStrategy: t.aiStrategy,
        isTemporaryTakeover: false,
        squad: [],
      });
    }

    // Build ordered queue strictly respecting set order (skipping retained/unavailable players)
    const eligible = seasonPlayers.filter(
      (p) => p.availabilityStatus !== 'retained' && p.availabilityStatus !== 'unavailable' && p.availabilityStatus !== 'injured'
    );

    const queue: AuctionLotSnapshot[] = [];
    let lotOrder = 1;
    for (const setKey of setOrder) {
      if (setKey === 'unsold') continue;
      const inSet = eligible
        .filter((p) => p.auctionSet === setKey)
        .sort((a, b) => (b.overallRating ?? 0) - (a.overallRating ?? 0));
      for (const player of inSet) {
        if (maxLots && queue.length >= maxLots) break;
        const isFallback = player.basePriceLakhs === null;
        const basePriceLakhs = isFallback
          ? deriveCustomFallbackBasePriceLakhs(player.overallRating)
          : player.basePriceLakhs!;
        queue.push({
          id: crypto.randomUUID(),
          player,
          auctionSet: setKey,
          roundNumber: 1,
          lotOrder: lotOrder++,
          basePriceLakhs,
          isCustomFallbackBasePrice: isFallback,
          status: 'queued',
          currentBidLakhs: null,
          highestBidderTeamCode: null,
          soldPriceLakhs: null,
          bidDeadlineAt: null,
        });
      }
      if (maxLots && queue.length >= maxLots) break;
    }

    const state: InternalAuctionState = {
      roomId: room.id,
      status: queue.length > 0 ? 'live' : 'completed',
      setOrder,
      queue,
      currentLot: null,
      unsoldQueue: [],
      soldHistory: [],
      bids: [],
      budgets,
      purchasedPlayerRefs: new Set(),
      takeoverLogs: [],
    };

    this.auctions.set(room.id, state);
    if (queue.length > 0) {
      this.openNextLotInternal(state, room.rules.bidTimerSeconds);
    }
    return this.toSnapshot(state);
  }

  getSnapshot(roomId: string): AuctionSnapshot | null {
    const state = this.auctions.get(roomId);
    return state ? this.toSnapshot(state) : null;
  }

  private openNextLotInternal(state: InternalAuctionState, bidTimerSeconds: number): void {
    const next = state.queue.shift();
    if (!next) {
      state.currentLot = null;
      state.status = 'completed';
      return;
    }
    next.status = 'active';
    next.bidDeadlineAt = new Date(Date.now() + bidTimerSeconds * 1000).toISOString();
    state.currentLot = next;
  }

  placeBid(
    room: RoomSnapshot,
    teamCode: FranchiseCode,
    lotId: string,
    amountLakhs: number,
    source: BidSource
  ): AuctionSnapshot {
    const state = this.getOrThrow(room.id);
    if (state.status !== 'live' && state.status !== 'unsold_round') {
      throw new RoomError('AUCTION_NOT_LIVE', 'Auction is not currently accepting bids.', 409);
    }
    const lot = state.currentLot;
    if (!lot || lot.id !== lotId || lot.status !== 'active') {
      throw new RoomError('INVALID_LOT', 'This player lot is not currently active.', 409);
    }

    const teamState = room.teams.find((t) => t.teamCode === teamCode);
    if (!teamState) {
      throw new RoomError('TEAM_NOT_FOUND', `Unknown team ${teamCode}.`, 404);
    }

    // Enforce single-authority control: AI cannot bid for a human-controlled team and vice versa.
    if (source === 'human' && teamState.activeController !== 'human') {
      throw new RoomError(
        'NOT_ACTIVE_CONTROLLER',
        'Your franchise is currently under temporary AI takeover. Reclaim control first.',
        409
      );
    }
    if (source === 'ai' && teamState.activeController !== 'ai') {
      throw new RoomError(
        'AI_CONTROL_BLOCKED',
        'AI cannot bid for a franchise actively controlled by a human manager.',
        409
      );
    }

    if (state.purchasedPlayerRefs.has(lot.player.externalRef.toLowerCase())) {
      throw new RoomError('DUPLICATE_PURCHASE', 'This player has already been sold.', 409);
    }

    if (lot.highestBidderTeamCode === teamCode) {
      throw new RoomError('ALREADY_HIGHEST_BIDDER', 'Your team already holds the highest bid.', 409);
    }

    const required = getRequiredNextBidLakhs(lot.currentBidLakhs, lot.basePriceLakhs);
    if (amountLakhs < required) {
      throw new RoomError(
        'BID_TOO_LOW',
        `Minimum valid bid is Rs ${required} L.`,
        400
      );
    }

    const budget = state.budgets.get(teamCode)!;
    if (budget.squadCount >= room.rules.maxSquadSize) {
      throw new RoomError(
        'SQUAD_FULL',
        `Your squad already reached the maximum of ${room.rules.maxSquadSize} players.`,
        409
      );
    }
    if (!lot.player.isIndian && budget.overseasCount >= room.rules.maxOverseasSquad) {
      throw new RoomError(
        'OVERSEAS_LIMIT_REACHED',
        `Your franchise already has ${budget.overseasCount}/${room.rules.maxOverseasSquad} overseas players.`,
        409
      );
    }

    const lowestTier = Math.min(...room.rules.basePriceTiersLakhs);
    const minSlotsLeftAfter = Math.max(0, room.rules.minSquadSize - budget.squadCount - 1);
    const reserveNeeded = minSlotsLeftAfter * lowestTier;
    if (budget.remainingLakhs - amountLakhs < reserveNeeded) {
      throw new RoomError(
        'INSUFFICIENT_PURSE_RESERVE',
        `Bid leaves insufficient purse to fill your remaining ${minSlotsLeftAfter} minimum squad slot(s) (needs Rs ${reserveNeeded} L reserve).`,
        409
      );
    }

    lot.currentBidLakhs = amountLakhs;
    lot.highestBidderTeamCode = teamCode;
    lot.bidDeadlineAt = new Date(
      Date.now() + Math.max(8, Math.min(room.rules.bidTimerSeconds, 12)) * 1000
    ).toISOString();

    state.bids.unshift({
      id: crypto.randomUUID(),
      lotId: lot.id,
      teamCode,
      source,
      amountLakhs,
      createdAt: new Date().toISOString(),
    });

    if (source === 'ai') {
      const b = state.budgets.get(teamCode)!;
      if (b.isTemporaryTakeover) {
        state.takeoverLogs.unshift({
          teamCode,
          message: `Temporary AI bid Rs ${amountLakhs} L on ${lot.player.fullName}.`,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return this.toSnapshot(state);
  }

  /**
   * Executes one intelligent AI bidding step across all AI-controlled franchises.
   * Returns the updated snapshot and whether any AI team placed a bid.
   */
  runAiBiddingStep(room: RoomSnapshot): { snapshot: AuctionSnapshot; aiBidPlaced: boolean } {
    const state = this.getOrThrow(room.id);
    const lot = state.currentLot;
    if (!lot || lot.status !== 'active' || (state.status !== 'live' && state.status !== 'unsold_round')) {
      return { snapshot: this.toSnapshot(state), aiBidPlaced: false };
    }

    const queuedPlayers = state.queue.map((q) => q.player);
    const remainingSupply = countRemainingSupplyByRole(queuedPlayers, lot.player.primaryRole);

    const aiTeams = room.teams.filter((t) => t.activeController === 'ai');
    let bestCandidate: { teamCode: FranchiseCode; nextBid: number; headroom: number } | null = null;

    for (const team of aiTeams) {
      const budget = state.budgets.get(team.teamCode)!;
      const evalResult = evaluateAiBid(budget, lot, room.rules, remainingSupply);
      if (evalResult.shouldBid) {
        const headroom = evalResult.maxAcceptableBidLakhs - evalResult.nextBidLakhs;
        if (!bestCandidate || headroom > bestCandidate.headroom) {
          bestCandidate = {
            teamCode: team.teamCode,
            nextBid: evalResult.nextBidLakhs,
            headroom,
          };
        }
      }
    }

    if (!bestCandidate) {
      return { snapshot: this.toSnapshot(state), aiBidPlaced: false };
    }

    const snapshot = this.placeBid(
      room,
      bestCandidate.teamCode,
      lot.id,
      bestCandidate.nextBid,
      'ai'
    );
    return { snapshot, aiBidPlaced: true };
  }

  finalizeCurrentLot(room: RoomSnapshot): AuctionSnapshot {
    const state = this.getOrThrow(room.id);
    const lot = state.currentLot;
    if (!lot || lot.status !== 'active') {
      throw new RoomError('NO_ACTIVE_LOT', 'No active player lot to finalize.', 409);
    }

    if (lot.highestBidderTeamCode && lot.currentBidLakhs !== null) {
      const winnerCode = lot.highestBidderTeamCode;
      const price = lot.currentBidLakhs;
      const budget = state.budgets.get(winnerCode)!;

      const entry: SquadPlayerEntry = {
        player: lot.player,
        acquiredVia: 'auction',
        purchasePriceLakhs: price,
        inPlayingXI: false,
        isSubstitute: false,
        isCaptain: false,
        isWicketkeeper: lot.player.primaryRole === 'wicketkeeper',
        battingOrder: null,
      };
      budget.squad.push(entry);
      budget.spentLakhs += price;
      budget.remainingLakhs -= price;
      budget.squadCount += 1;
      if (!lot.player.isIndian) budget.overseasCount += 1;
      if (lot.player.primaryRole === 'wicketkeeper') budget.wicketkeeperCount += 1;
      else if (lot.player.primaryRole === 'batter') budget.batterCount += 1;
      else if (lot.player.primaryRole === 'bowler') budget.bowlerCount += 1;
      else budget.allRounderCount += 1;

      lot.status = 'sold';
      lot.soldPriceLakhs = price;
      lot.bidDeadlineAt = null;
      state.purchasedPlayerRefs.add(lot.player.externalRef.toLowerCase());
      state.soldHistory.unshift(lot);

      if (budget.isTemporaryTakeover) {
        state.takeoverLogs.unshift({
          teamCode: winnerCode,
          message: `Temporary AI bought ${lot.player.fullName} for Rs ${price} L.`,
          timestamp: new Date().toISOString(),
        });
      }
    } else {
      lot.status = 'unsold';
      lot.bidDeadlineAt = null;
      if (room.rules.enableUnsoldRounds && lot.roundNumber === 1) {
        state.unsoldQueue.push({
          ...lot,
          id: crypto.randomUUID(),
          roundNumber: 2,
          auctionSet: 'unsold',
          status: 'queued',
          currentBidLakhs: null,
          highestBidderTeamCode: null,
          soldPriceLakhs: null,
          bidDeadlineAt: null,
        });
      }
    }

    if (state.queue.length === 0 && room.rules.enableUnsoldRounds && state.unsoldQueue.length > 0 && state.status === 'live') {
      state.status = 'unsold_round';
      state.queue.push(...state.unsoldQueue.splice(0));
    }

    this.openNextLotInternal(state, room.rules.bidTimerSeconds);
    return this.toSnapshot(state);
  }

  togglePause(roomId: string): AuctionSnapshot {
    const state = this.getOrThrow(roomId);
    if (state.status === 'live') {
      state.status = 'paused';
    } else if (state.status === 'paused') {
      state.status = 'live';
    }
    return this.toSnapshot(state);
  }

  markTemporaryTakeover(roomId: string, teamCode: FranchiseCode, enabled: boolean): void {
    const state = this.auctions.get(roomId);
    if (!state) return;
    const budget = state.budgets.get(teamCode);
    if (!budget) return;
    budget.isTemporaryTakeover = enabled;
    state.takeoverLogs.unshift({
      teamCode,
      message: enabled
        ? 'Human manager disconnected — AI temporarily took control.'
        : 'Human manager reconnected and reclaimed control.',
      timestamp: new Date().toISOString(),
    });
  }
}
