import { describe, expect, it } from 'vitest';
import { TOTAL_FRANCHISES } from '@shared';
import type { AuthUser } from '../auth';
import { RoomError, RoomStore } from '../rooms/roomStore';

const makeUser = (n: number): AuthUser => ({
  userId: `user-${n}`,
  displayName: `Manager ${n}`,
  authMode: 'local_dev',
});

describe('RoomStore (Phase 3)', () => {
  it('always creates exactly 10 franchises and calculates AI slots correctly', () => {
    const store = new RoomStore(null);
    const room = store.createRoom(makeUser(1), {
      name: 'Friends Mega Auction',
      customRoomCode: 'IPL2027',
    });

    expect(room.roomCode).toBe('IPL2027');
    expect(room.teams).toHaveLength(TOTAL_FRANCHISES);
    expect(room.humanCount).toBe(1);
    expect(room.aiSlotsCount).toBe(9);
  });

  it('rejects duplicate room codes', () => {
    const store = new RoomStore(null);
    store.createRoom(makeUser(1), { name: 'Room A', customRoomCode: 'TEST99' });

    expect(() =>
      store.createRoom(makeUser(2), { name: 'Room B', customRoomCode: 'TEST99' })
    ).toThrow(RoomError);
  });

  it('protects private rooms with password hashing and blocks unauthorized reads', () => {
    const store = new RoomStore(null);
    const room = store.createRoom(makeUser(1), {
      name: 'Private League',
      password: 'secret-password',
    });

    expect(() => store.getRoomForMember(room.id, 'intruder')).toThrow(RoomError);
    expect(() =>
      store.joinRoom(makeUser(2), { roomCode: room.roomCode, password: 'wrong' })
    ).toThrow(RoomError);

    const joined = store.joinRoom(makeUser(2), {
      roomCode: room.roomCode,
      password: 'secret-password',
    });
    expect(joined.humanCount).toBe(2);
    expect(joined.aiSlotsCount).toBe(8);
  });

  it('enforces a hard cap of 10 human managers per room', () => {
    const store = new RoomStore(null);
    const room = store.createRoom(makeUser(1), { name: 'Full Room' });

    for (let i = 2; i <= 10; i += 1) {
      store.joinRoom(makeUser(i), { roomCode: room.roomCode });
    }

    expect(() => store.joinRoom(makeUser(11), { roomCode: room.roomCode })).toThrow(
      RoomError
    );
  });

  it('allows only host to update rules and tracks disconnect/reconnect cleanly', () => {
    const store = new RoomStore(null);
    const room = store.createRoom(makeUser(1), { name: 'Sync Test' });
    store.joinRoom(makeUser(2), { roomCode: room.roomCode });

    expect(() =>
      store.updateRules(room.id, 'user-2', { startingPurseLakhs: 10000 })
    ).toThrow(RoomError);

    const updated = store.updateRules(room.id, 'user-1', {
      startingPurseLakhs: 10000,
    });
    expect(updated.rules.startingPurseLakhs).toBe(10000);

    const afterDisconnect = store.markDisconnected(room.id, 'user-2');
    const disconnectedMember = afterDisconnect?.participants.find(
      (p) => p.userId === 'user-2'
    );
    expect(disconnectedMember?.connectionStatus).toBe('disconnected');
    expect(disconnectedMember?.reconnectDeadlineAt).toBeTruthy();

    const afterReconnect = store.markConnected(room.id, 'user-2');
    const reconnectedMember = afterReconnect.participants.find(
      (p) => p.userId === 'user-2'
    );
    expect(reconnectedMember?.connectionStatus).toBe('connected');
    expect(reconnectedMember?.reconnectDeadlineAt).toBeNull();
  });
});
