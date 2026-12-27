import type {
  PlayerFilterQuery,
  PlayerImportReport,
  PlayerListResponse,
  PlayerRecord,
  SeasonRecord,
} from '@shared';
import starterSeed from '../../../database/seeds/starter_players.json';
import type { ManagerProfile } from '../context/AuthContext';
import { API_BASE_URL } from './api';
import { isSupabaseConfigured, supabase } from './supabase';

const OFFLINE_SEASONS: SeasonRecord[] = [
  {
    id: 'season-2025',
    yearLabel: '2025',
    name: 'IPL 2025 Season (Sample Pool)',
    isOfficialRules: false,
    playerCount: (starterSeed as unknown[]).length,
    createdAt: '2026-12-27T00:00:00Z',
  },
  {
    id: 'season-2026',
    yearLabel: '2026',
    name: 'IPL 2026 Season (Sample Pool)',
    isOfficialRules: false,
    playerCount: (starterSeed as unknown[]).length,
    createdAt: '2026-12-27T00:00:00Z',
  },
  {
    id: 'season-2027',
    yearLabel: '2027',
    name: 'IPL 2027 Season (Custom Pool)',
    isOfficialRules: false,
    playerCount: (starterSeed as unknown[]).length,
    createdAt: '2026-12-27T00:00:00Z',
  },
];

function getOfflinePlayers(seasonId: string): PlayerRecord[] {
  return (starterSeed as Omit<PlayerRecord, 'id' | 'seasonId'>[]).map((p, idx) => ({
    ...p,
    id: `${seasonId}-${idx}-${p.externalRef}`,
    seasonId,
  }));
}

const hasRemoteBackendUrl = Boolean(
  import.meta.env.VITE_API_URL?.trim() &&
    !import.meta.env.VITE_API_URL.includes('localhost')
);

function shouldTryLocalBackend(): boolean {
  if (hasRemoteBackendUrl) return true;
  if (typeof window === 'undefined') return true;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

export async function fetchSeasonsWithFallback(): Promise<{
  seasons: SeasonRecord[];
  source: 'server' | 'supabase' | 'offline';
}> {
  if (shouldTryLocalBackend()) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/seasons`);
      if (res.ok) {
        const data = (await res.json()) as { seasons: SeasonRecord[] };
        return { seasons: data.seasons, source: 'server' };
      }
    } catch {
      // Fall back to live Supabase Postgres public read, then offline seed.
    }
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('auction_seasons')
      .select('id, year_label, name, is_official_rules, created_at')
      .order('year_label', { ascending: true });
    if (!error && data && data.length > 0) {
      return {
        source: 'supabase',
        seasons: data.map((row) => ({
          id: row.id as string,
          yearLabel: row.year_label as string,
          name: row.name as string,
          isOfficialRules: Boolean(row.is_official_rules),
          playerCount: (starterSeed as unknown[]).length,
          createdAt: row.created_at as string,
        })),
      };
    }
  }

  return { seasons: OFFLINE_SEASONS, source: 'offline' };
}

export async function fetchPlayersWithFallback(
  seasonId: string,
  filter: PlayerFilterQuery
): Promise<PlayerListResponse & { source: 'server' | 'supabase' | 'offline' }> {
  const params = new URLSearchParams();
  if (filter.search) params.set('search', filter.search);
  if (filter.segment) params.set('segment', filter.segment);
  if (filter.country) params.set('country', filter.country);
  if (filter.role) params.set('role', filter.role);
  if (filter.bowlingSubtype) params.set('bowlingSubtype', filter.bowlingSubtype);
  if (filter.auctionSet) params.set('auctionSet', filter.auctionSet);
  if (filter.availability) params.set('availability', filter.availability);
  if (typeof filter.minBasePriceLakhs === 'number') {
    params.set('minBasePriceLakhs', String(filter.minBasePriceLakhs));
  }
  if (typeof filter.maxBasePriceLakhs === 'number') {
    params.set('maxBasePriceLakhs', String(filter.maxBasePriceLakhs));
  }
  if (typeof filter.minRating === 'number') {
    params.set('minRating', String(filter.minRating));
  }
  if (typeof filter.maxRating === 'number') {
    params.set('maxRating', String(filter.maxRating));
  }
  params.set('page', String(filter.page ?? 1));
  params.set('pageSize', String(filter.pageSize ?? 24));

  if (shouldTryLocalBackend()) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/seasons/${seasonId}/players?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as PlayerListResponse;
        return { ...data, source: 'server' };
      }
    } catch {
      // Fall back to live Supabase Postgres public read, then offline seed.
    }
  }

  let all: PlayerRecord[] = getOfflinePlayers(seasonId);
  let resolvedSource: 'supabase' | 'offline' = 'offline';

  if (isSupabaseConfigured && supabase && !seasonId.startsWith('season-')) {
    const { data, error } = await supabase
      .from('season_players')
      .select(
        `id, season_id, pool_type, cap_status, intl_matches_test, intl_matches_odi, intl_matches_t20i,
         auction_set, base_price_lakhs, availability_status, overall_rating, batting_rating,
         bowling_rating, fielding_rating, verification_status, data_source, last_verified_at,
         players!inner (
           external_ref, full_name, country, nationality, is_indian, primary_role,
           bowling_subtype, batting_style, bowling_style, date_of_birth, domestic_teams,
           previous_ipl_teams, photo_url, is_licensed_photo
         )`
      )
      .eq('season_id', seasonId);

    if (!error && data && data.length > 0) {
      resolvedSource = 'supabase';
      all = data.map((row) => {
        const p = (Array.isArray(row.players) ? row.players[0] : row.players) as Record<string, unknown>;
        return {
          id: row.id as string,
          externalRef: p.external_ref as string,
          seasonId: row.season_id as string,
          fullName: p.full_name as string,
          country: p.country as string,
          nationality: p.nationality as string,
          isIndian: Boolean(p.is_indian),
          capStatus: row.cap_status as PlayerRecord['capStatus'],
          primaryRole: p.primary_role as PlayerRecord['primaryRole'],
          bowlingSubtype: (p.bowling_subtype as PlayerRecord['bowlingSubtype']) ?? 'none',
          battingStyle: (p.batting_style as string | null) ?? null,
          bowlingStyle: (p.bowling_style as string | null) ?? null,
          dateOfBirth: (p.date_of_birth as string | null) ?? null,
          intlAppearances: {
            test: (row.intl_matches_test as number | null) ?? null,
            odi: (row.intl_matches_odi as number | null) ?? null,
            t20i: (row.intl_matches_t20i as number | null) ?? null,
          },
          domesticTeams: (p.domestic_teams as string[]) ?? [],
          previousIplTeams: (p.previous_ipl_teams as string[]) ?? [],
          auctionSet: row.auction_set as PlayerRecord['auctionSet'],
          basePriceLakhs: (row.base_price_lakhs as number | null) ?? null,
          availabilityStatus: row.availability_status as PlayerRecord['availabilityStatus'],
          poolType: row.pool_type as PlayerRecord['poolType'],
          overallRating: (row.overall_rating as number | null) ?? null,
          battingRating: (row.batting_rating as number | null) ?? null,
          bowlingRating: (row.bowling_rating as number | null) ?? null,
          fieldingRating: (row.fielding_rating as number | null) ?? null,
          photoUrl: (p.photo_url as string | null) ?? null,
          isLicensedPhoto: Boolean(p.is_licensed_photo),
          verificationStatus: row.verification_status as PlayerRecord['verificationStatus'],
          dataSource: row.data_source as string,
          lastVerifiedAt: (row.last_verified_at as string | null) ?? null,
        };
      });
    }
  }

  const countries = Array.from(new Set(all.map((p) => p.country))).sort();
  const q = filter.search?.trim().toLowerCase() ?? '';

  const filtered = all.filter((p) => {
    if (q) {
      const hay = `${p.fullName} ${p.country} ${p.primaryRole} ${p.battingStyle ?? ''} ${p.bowlingStyle ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filter.segment && filter.segment !== 'all') {
      if (filter.segment === 'indian' && !p.isIndian) return false;
      if (filter.segment === 'overseas' && p.isIndian) return false;
      if (
        (filter.segment === 'indian_capped' ||
          filter.segment === 'indian_uncapped' ||
          filter.segment === 'overseas_capped' ||
          filter.segment === 'overseas_uncapped') &&
        p.capStatus !== filter.segment
      ) {
        return false;
      }
    }
    if (filter.country && filter.country !== 'all' && p.country !== filter.country) return false;
    if (filter.role && p.primaryRole !== filter.role) return false;
    if (filter.bowlingSubtype && p.bowlingSubtype !== filter.bowlingSubtype) return false;
    if (filter.auctionSet && p.auctionSet !== filter.auctionSet) return false;
    if (filter.availability && p.availabilityStatus !== filter.availability) return false;
    if (typeof filter.minRating === 'number') {
      if (p.overallRating === null || p.overallRating < filter.minRating) return false;
    }
    if (typeof filter.maxRating === 'number') {
      if (p.overallRating === null || p.overallRating > filter.maxRating) return false;
    }
    if (typeof filter.minBasePriceLakhs === 'number') {
      if (p.basePriceLakhs === null || p.basePriceLakhs < filter.minBasePriceLakhs) return false;
    }
    if (typeof filter.maxBasePriceLakhs === 'number') {
      if (p.basePriceLakhs === null || p.basePriceLakhs > filter.maxBasePriceLakhs) return false;
    }
    return true;
  });

  filtered.sort((a, b) => (b.overallRating ?? 0) - (a.overallRating ?? 0) || a.fullName.localeCompare(b.fullName));
  const pageSize = filter.pageSize ?? 24;
  const page = filter.page ?? 1;
  const start = (page - 1) * pageSize;
  const season = OFFLINE_SEASONS.find((s) => s.id === seasonId) ?? OFFLINE_SEASONS[2];

  return {
    season,
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
    countries,
    source: resolvedSource,
  };
}

export async function importPlayersApi(
  user: ManagerProfile,
  seasonId: string,
  format: 'csv' | 'json',
  payload: string | unknown,
  mode: 'skip_duplicates' | 'update_existing'
): Promise<PlayerImportReport> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.Authorization = `Bearer ${data.session.access_token}`;
    }
  } else {
    headers['x-dev-user-id'] = user.id;
    headers['x-dev-display-name'] = user.displayName;
  }

  const res = await fetch(`${API_BASE_URL}/api/admin/players/import`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ seasonId, format, payload, mode }),
  });
  const body = (await res.json()) as { report?: PlayerImportReport; error?: { message: string } };
  if (!res.ok || !body.report) {
    throw new Error(body.error?.message ?? 'Import failed.');
  }
  return body.report;
}
