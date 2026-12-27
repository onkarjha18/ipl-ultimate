import { describe, expect, it } from 'vitest';
import { FRANCHISES, TOTAL_FRANCHISES } from '@shared';
import type { AuthUser } from '../auth';
import { RoomError, RoomStore } from '../rooms/roomStore';

const makeUser = (n: number): AuthUser => ({
  userId: `user-${n}`,
  displayName: `Manager ${n}`,
  authMode: 'local_dev',
});

describe('10-Team Selection & AI Assignment (Phase 4)', () => {
  it('verifies every split from 1 human (9 AI) through 10 humans (0 AI)', () => {
    for (let humans = 1; humans <= TOTAL_FRANCHISES; humans += 1) {
      const store = new RoomStore(null);
      const room = store.createRoom(makeUser(1), { name: `Split ${humans}` });
      store.advanceToTeamSelection(room.id, 'user-1');

      for (let i = 2; i <= humans; i += 1) {
        store.joinRoom(makeUser(i), { roomCode: room.roomCode });
      }

      for (let i = 1; i <= humans; i += 1) {
        store.selectTeam(room.id, `user-${i}`, FRANCHISES[i - 1].code);
      }

      // Before lock, unselected teams MUST remain 'available' (NOT AI yet!)
      const beforeLock = store.getRoomForMember(room.id, 'user-1');
      const aiBefore = beforeLock.teams.filter((t) => t.ownershipType === 'ai').length;
      expect(aiBefore).toBe(0);

      const locked = store.lockTeamsAndAssignAI(room.id, 'user-1');
      const humanCount = locked.teams.filter((t) => t.ownershipType === 'human').length;
      const aiCount = locked.teams.filter((t) => t.ownershipType === 'ai').length;

      expect(humanCount).toBe(humans);
      expect(aiCount).toBe(TOTAL_FRANCHISES - humans);
      expect(humanCount + aiCount).toBe(TOTAL_FRANCHISES);
      expect(locked.teamsLocked).toBe(true);
      expect(locked.status).toBe('auction_waiting');
    }
  });

  it('prevents duplicate ownership and allows switching before lock', () => {
    const store = new RoomStore(null);
    const room = store.createRoom(makeUser(1), { name: 'Switch Test' });
    store.joinRoom(makeUser(2), { roomCode: room.roomCode });
    store.advanceToTeamSelection(room.id, 'user-1');

    store.selectTeam(room.id, 'user-1', 'CSK');

    // User 2 cannot steal CSK
    expect(() => store.selectTeam(room.id, 'user-2', 'CSK')).toThrow(RoomError);

    // User 1 switches to MI -> CSK becomes available again
    store.selectTeam(room.id, 'user-1', 'MI');
    const afterSwitch = store.selectTeam(room.id, 'user-2', 'CSK');

    const csk = afterSwitch.teams.find((t) => t.teamCode === 'CSK');
    const mi = afterSwitch.teams.find((t) => t.teamCode === 'MI');
    expect(csk?.ownerUserId).toBe('user-2');
    expect(mi?.ownerUserId).toBe('user-1');
  });

  it('prevents locking if any human has not picked or if caller is not host', () => {
    const store = new RoomStore(null);
    const room = store.createRoom(makeUser(1), { name: 'Guard Test' });
    store.joinRoom(makeUser(2), { roomCode: room.roomCode });
    store.advanceToTeamSelection(room.id, 'user-1');
    store.selectTeam(room.id, 'user-1', 'RCB');

    expect(() => store.lockTeamsAndAssignAI(room.id, 'user-1')).toThrow(RoomError);

    store.selectTeam(room.id, 'user-2', 'KKR');
    expect(() => store.lockTeamsAndAssignAI(room.id, 'user-2')).toThrow(RoomError);

    const locked = store.lockTeamsAndAssignAI(room.id, 'user-1');
    expect(locked.teamsLocked).toBe(true);

    // Cannot switch after lock
    expect(() => store.selectTeam(room.id, 'user-1', 'SRH')).toThrow(RoomError);

    // AI managers receive varied strategies
    const aiStrategies = new Set(
      locked.teams.filter((t) => t.ownershipType === 'ai').map((t) => t.aiStrategy)
    );
    expect(aiStrategies.size).toBeGreaterThan(1);
  });
});
