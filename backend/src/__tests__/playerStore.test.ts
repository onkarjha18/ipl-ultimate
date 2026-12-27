import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PlayerStore } from '../players/playerStore';

const SEED_PATH = path.resolve(process.cwd(), '../database/seeds/starter_players.json');

describe('PlayerStore & Bulk Import (Phase 5)', () => {
  it('loads real capped & uncapped players across all 4 segments without fabricated prices', () => {
    const store = new PlayerStore(SEED_PATH);
    const seasons = store.listSeasons();
    expect(seasons.length).toBeGreaterThanOrEqual(3);

    const s2027 = store.queryPlayers('season-2027', { pageSize: 500 });
    expect(s2027.total).toBeGreaterThanOrEqual(150);
    expect(s2027.countries.length).toBeGreaterThanOrEqual(15);

    const indCap = store.queryPlayers('season-2027', { segment: 'indian_capped' });
    const indUncap = store.queryPlayers('season-2027', { segment: 'indian_uncapped' });
    const ovsCap = store.queryPlayers('season-2027', { segment: 'overseas_capped' });
    const ovsUncap = store.queryPlayers('season-2027', { segment: 'overseas_uncapped' });

    expect(indCap.total).toBeGreaterThan(20);
    expect(indUncap.total).toBeGreaterThan(20);
    expect(ovsCap.total).toBeGreaterThan(20);
    expect(ovsUncap.total).toBeGreaterThan(5);

    // Starter sample records MUST NOT fabricate base prices or international caps
    expect(s2027.items.every((p) => p.basePriceLakhs === null)).toBe(true);
    expect(s2027.items.every((p) => p.intlAppearances.t20i === null)).toBe(true);
  });

  it('keeps seasons isolated when importing new CSV players', () => {
    const store = new PlayerStore(SEED_PATH);
    const csv = [
      'external_ref,full_name,country,nationality,is_indian,cap_status,primary_role,bowling_subtype,auction_set,base_price_lakhs,availability_status,pool_type,overall_rating,batting_rating,bowling_rating,fielding_rating,verification_status,data_source',
      'IND-IMPORT-TEST,Test Domestic Import,India,Indian,true,indian_uncapped,batter,none,uncapped_indian_batters,30,available,custom_expanded,71,73,20,70,unverified,Unit test source',
    ].join('\n');

    const before2025 = store.queryPlayers('season-2025', {}).total;
    const before2027 = store.queryPlayers('season-2027', {}).total;

    const firstImport = store.importPlayers('season-2027', 'csv', csv, 'skip_duplicates');
    expect(firstImport.added).toBe(1);
    expect(firstImport.errors).toHaveLength(0);

    // Duplicate skipped on second run
    const secondImport = store.importPlayers('season-2027', 'csv', csv, 'skip_duplicates');
    expect(secondImport.added).toBe(0);
    expect(secondImport.duplicatesSkipped).toBe(1);

    // Season 2025 remains untouched!
    expect(store.queryPlayers('season-2025', {}).total).toBe(before2025);
    expect(store.queryPlayers('season-2027', {}).total).toBe(before2027 + 1);
  });
});
