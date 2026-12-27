import { describe, expect, it } from 'vitest';
import { getRequiredNextBidLakhs, type PlayerRecord } from '@shared';
import type { AuthUser } from '../auth';
import { AuctionEngine } from '../auction/auctionEngine';
import { RoomError, RoomStore } from '../rooms/roomStore';

const makeUser = (n: number): AuthUser => ({
  userId: `u-${n}`,
  displayName: `Manager ${n}`,
  authMode: 'local_dev',
});

function makePlayer(idx: number, isIndian = true, role: PlayerRecord['primaryRole'] = 'batter'): PlayerRecord {
  return {
    id: `p-${idx}`,
    externalRef: `EXT-${idx}`,
    seasonId: 'season-2027',
    fullName: `Real Sample Player ${idx}`,
    country: isIndian ? 'India' : 'Australia',
    nationality: isIndian ? 'Indian' : 'Australia',
    isIndian,
    capStatus: isIndian ? 'indian_capped' : 'overseas_capped',
    primaryRole: role,
    bowlingSubtype: role === 'bowler' ? 'fast' : 'none',
    battingStyle: 'Right-hand bat',
    bowlingStyle: null,
    dateOfBirth: null,
    intlAppearances: { test: null, odi: null, t20i: null },
    domesticTeams: [],
    previousIplTeams: [],
    auctionSet: 'marquee',
    basePriceLakhs: 100,
    availabilityStatus: 'available',
    poolType: 'sample_pool',
    overallRating: 90,
    battingRating: 88,
    bowlingRating: 40,
    fieldingRating: 80,
    photoUrl: null,
    isLicensedPhoto: false,
    verificationStatus: 'sample',
    dataSource: 'Unit test',
    lastVerifiedAt: null,
  };
}

describe('AuctionEngine (Phase 6)', () => {
  it('validates increment ladder, blocks self-outbid, and deducts purse on sold', () => {
    const store = new RoomStore(null);
    const engine = new AuctionEngine();

    let room = store.createRoom(makeUser(1), { name: 'Auction Test' });
    store.joinRoom(makeUser(2), { roomCode: room.roomCode });
    store.advanceToTeamSelection(room.id, 'u-1');
    store.selectTeam(room.id, 'u-1', 'CSK');
    store.selectTeam(room.id, 'u-2', 'MI');
    room = store.lockTeamsAndAssignAI(room.id, 'u-1');

    const startSnap = engine.startAuction(room, [makePlayer(1), makePlayer(2)]);
    const lot = startSnap.currentLot!;
    expect(lot).toBeTruthy();

    // First valid bid at base price (100L)
    const bid1 = engine.placeBid(room, 'CSK', lot.id, 100, 'human');
    expect(bid1.currentLot?.highestBidderTeamCode).toBe('CSK');

    // Cannot bid against yourself
    expect(() => engine.placeBid(room, 'CSK', lot.id, 110, 'human')).toThrow(RoomError);

    // Must meet increment ladder (100L -> next is 110L)
    expect(getRequiredNextBidLakhs(100, 100)).toBe(110);
    expect(() => engine.placeBid(room, 'MI', lot.id, 105, 'human')).toThrow(RoomError);

    engine.placeBid(room, 'MI', lot.id, 110, 'human');
    const afterSold = engine.finalizeCurrentLot(room);
    const mi = afterSold.teamBudgets.find((b) => b.teamCode === 'MI')!;
    expect(mi.spentLakhs).toBe(110);
    expect(mi.squadCount).toBe(1);
    expect(afterSold.soldCount).toBe(1);
  });

  it('enforces overseas limit and mandatory squad reserve', () => {
    const store = new RoomStore(null);
    const engine = new AuctionEngine();

    let room = store.createRoom(makeUser(1), {
      name: 'Overseas Cap Test',
      rules: {
        maxOverseasSquad: 1,
        maxOverseasPlayingXI: 1,
        minSquadSize: 2,
        startingPurseLakhs: 1000,
      },
    });
    store.advanceToTeamSelection(room.id, 'u-1');
    store.selectTeam(room.id, 'u-1', 'RCB');
    room = store.lockTeamsAndAssignAI(room.id, 'u-1');

    const start = engine.startAuction(room, [makePlayer(1, false), makePlayer(2, false)]);
    // Trying to spend full 1000L leaving 0 for remaining min slot (needs 30L reserve) MUST fail
    expect(() => engine.placeBid(room, 'RCB', start.currentLot!.id, 1000, 'human')).toThrow(
      RoomError
    );

    engine.placeBid(room, 'RCB', start.currentLot!.id, 100, 'human');
    const lot2 = engine.finalizeCurrentLot(room).currentLot!;
    // Overseas limit is 1/1 -> second overseas player MUST fail
    expect(() => engine.placeBid(room, 'RCB', lot2.id, 100, 'human')).toThrow(RoomError);
  });
});
