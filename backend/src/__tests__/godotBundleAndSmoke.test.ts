import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer } from '../app';
import { PlayerStore } from '../players/playerStore';
import { RoomStore } from '../rooms/roomStore';

const SEED_PATH = path.resolve(process.cwd(), '../database/seeds/starter_players.json');

describe('Live HTTP Smoke Test & Godot 4 Bundle Bridge (Phases 11–15)', () => {
  let baseUrl = '';
  let closeServer: () => Promise<void>;

  beforeAll(async () => {
    const { httpServer } = createServer(new RoomStore(null), new PlayerStore(SEED_PATH));
    await new Promise<void>((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = httpServer.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
    closeServer = () => new Promise<void>((resolve) => httpServer.close(() => resolve()));
  });

  afterAll(async () => {
    await closeServer();
  });

  it('serves health, exact 10 franchises, and blocks unauthenticated room creation', async () => {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json() as Promise<{ status: string; totalFranchises: number }>);
    expect(health.status).toBe('ok');
    expect(health.totalFranchises).toBe(10);

    const teams = await fetch(`${baseUrl}/api/teams`).then((r) => r.json() as Promise<{ teams: unknown[] }>);
    expect(teams.teams).toHaveLength(10);

    const unauthRoom = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Sneak' }),
    });
    expect(unauthRoom.status).toBe(401);
  });

  it('serves a valid Godot 4 3D match bundle with 11-player Playing XIs and runs live tournament API', async () => {
    const bundleRes = await fetch(`${baseUrl}/api/matches/demo/godot-bundle?overs=5&pitch=spin`);
    expect(bundleRes.status).toBe(200);
    const bundle = (await bundleRes.json()) as {
      oversPerInnings: number;
      venue: { pitchType: string };
      teams: { home: { playingXI: unknown[] }; away: { playingXI: unknown[] } };
    };
    expect(bundle.oversPerInnings).toBe(5);
    expect(bundle.venue.pitchType).toBe('spin');
    expect(bundle.teams.home.playingXI).toHaveLength(11);
    expect(bundle.teams.away.playingXI).toHaveLength(11);

    const tourRes = await fetch(`${baseUrl}/api/tournament/demo-simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ format: 'single_round_robin', oversPerInnings: 5, seed: 55 }),
    });
    expect(tourRes.status).toBe(200);
    const tourData = (await tourRes.json()) as {
      tournament: { pointsTable: unknown[]; champion: string };
    };
    expect(tourData.tournament.pointsTable).toHaveLength(10);
    expect(tourData.tournament.champion).toBeTruthy();
  });
});
