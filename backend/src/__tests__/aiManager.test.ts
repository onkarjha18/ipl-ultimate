import { describe, expect, it } from 'vitest';
import { DEFAULT_CUSTOM_AUCTION_RULES, type AuctionLotSnapshot, type TeamAuctionBudget } from '@shared';
import { evaluateAiBid } from '../ai/aiAuctionManager';
import { AuctionEngine } from '../auction/auctionEngine';
import { RoomError, RoomStore } from '../rooms/roomStore';

function makeBudget(strategy: TeamAuctionBudget['aiStrategy']): TeamAuctionBudget {
  return {
    teamCode: 'KKR',
    startingPurseLakhs: 12000,
    spentLakhs: 0,
    remainingLakhs: 12000,
    squadCount: 0,
    overseasCount: 0,
    wicketkeeperCount: 0,
    batterCount: 0,
    bowlerCount: 0,
    allRounderCount: 0,
    aiStrategy: strategy,
    isTemporaryTakeover: false,
    squad: [],
  };
}

const sampleLot: AuctionLotSnapshot = {
  id: 'lot-1',
  auctionSet: 'marquee',
  roundNumber: 1,
  lotOrder: 1,
  basePriceLakhs: 200,
  isCustomFallbackBasePrice: false,
  status: 'active',
  currentBidLakhs: null,
  highestBidderTeamCode: null,
  soldPriceLakhs: null,
  bidDeadlineAt: null,
  player: {
    id: 'p-1',
    externalRef: 'IND-STAR',
    seasonId: 'season-2027',
    fullName: 'Star Batter',
    country: 'India',
    nationality: 'India',
    isIndian: true,
    capStatus: 'indian_capped',
    primaryRole: 'batter',
    bowlingSubtype: 'none',
    battingStyle: 'Right-hand bat',
    bowlingStyle: null,
    dateOfBirth: null,
    intlAppearances: { test: null, odi: null, t20i: null },
    domesticTeams: [],
    previousIplTeams: [],
    auctionSet: 'marquee',
    basePriceLakhs: 200,
    availabilityStatus: 'available',
    poolType: 'sample_pool',
    overallRating: 92,
    battingRating: 94,
    bowlingRating: 20,
    fieldingRating: 86,
    photoUrl: null,
    isLicensedPhoto: false,
    verificationStatus: 'sample',
    dataSource: 'Test',
    lastVerifiedAt: null,
  },
};

describe('Intelligent AI Manager & Disconnect Takeover (Phase 7)', () => {
  it('assigns higher valuation for aggressive vs budget-conscious AI managers', () => {
    const agg = evaluateAiBid(makeBudget('aggressive'), sampleLot, DEFAULT_CUSTOM_AUCTION_RULES, 4);
    const bud = evaluateAiBid(makeBudget('budget_conscious'), sampleLot, DEFAULT_CUSTOM_AUCTION_RULES, 4);
    expect(agg.maxAcceptableBidLakhs).toBeGreaterThan(bud.maxAcceptableBidLakhs);
  });

  it('prevents simultaneous human and AI control during temporary takeover', () => {
    const store = new RoomStore(null);
    const engine = new AuctionEngine();

    let room = store.createRoom(
      { userId: 'h-1', displayName: 'Onkar', authMode: 'local_dev' },
      { name: 'Takeover Room' }
    );
    store.advanceToTeamSelection(room.id, 'h-1');
    store.selectTeam(room.id, 'h-1', 'CSK');
    room = store.lockTeamsAndAssignAI(room.id, 'h-1');

    const start = engine.startAuction(room, [sampleLot.player]);
    const lotId = start.currentLot!.id;

    // While human owns control, AI cannot bid for CSK
    expect(() => engine.placeBid(room, 'CSK', lotId, 200, 'ai')).toThrow(RoomError);

    // Activate temporary AI takeover
    const takeover = store.activateTemporaryAiTakeover(room.id, 'h-1')!;
    engine.markTemporaryTakeover(room.id, takeover.teamCode, true);

    // While AI holds temporary control, human CANNOT bid simultaneously
    expect(() => engine.placeBid(takeover.snapshot, 'CSK', lotId, 200, 'human')).toThrow(
      RoomError
    );

    // AI CAN bid conservatively during takeover
    const aiBid = engine.placeBid(takeover.snapshot, 'CSK', lotId, 200, 'ai');
    expect(aiBid.currentLot?.highestBidderTeamCode).toBe('CSK');

    // Human reconnects and safely reclaims control
    const reclaimed = store.reclaimHumanControl(room.id, 'h-1');
    engine.markTemporaryTakeover(room.id, reclaimed.teamCode, false);
    expect(
      reclaimed.snapshot.teams.find((t) => t.teamCode === 'CSK')?.activeController
    ).toBe('human');
  });
});
