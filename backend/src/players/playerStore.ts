import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  PlayerFilterQuery,
  PlayerImportReport,
  PlayerListResponse,
  PlayerRecord,
  SeasonRecord,
} from '@shared';
import {
  parseCsvPlayers,
  parseJsonPlayers,
  type ValidatedImportPlayer,
} from './importParser';

interface SeedPlayerRaw {
  externalRef: string;
  fullName: string;
  country: string;
  nationality: string;
  isIndian: boolean;
  capStatus: PlayerRecord['capStatus'];
  primaryRole: PlayerRecord['primaryRole'];
  bowlingSubtype: PlayerRecord['bowlingSubtype'];
  battingStyle: string | null;
  bowlingStyle: string | null;
  dateOfBirth: string | null;
  intlAppearances: PlayerRecord['intlAppearances'];
  domesticTeams: string[];
  previousIplTeams: string[];
  auctionSet: PlayerRecord['auctionSet'];
  basePriceLakhs: number | null;
  availabilityStatus: PlayerRecord['availabilityStatus'];
  poolType: PlayerRecord['poolType'];
  overallRating: number | null;
  battingRating: number | null;
  bowlingRating: number | null;
  fieldingRating: number | null;
  photoUrl: string | null;
  isLicensedPhoto: boolean;
  verificationStatus: PlayerRecord['verificationStatus'];
  dataSource: string;
  lastVerifiedAt: string | null;
}

/**
 * Season-isolated player database store.
 * Seeds from database/seeds/starter_players.json without fabricating stats or prices.
 * Designed so PostgreSQL/Supabase queries drop in cleanly without changing API contracts.
 */
export class PlayerStore {
  private readonly seasons = new Map<string, Omit<SeasonRecord, 'playerCount'>>();
  private readonly seasonPlayers = new Map<string, Map<string, PlayerRecord>>();

  constructor(seedFilePath?: string) {
    const defaultSeed = path.resolve(
      process.cwd(),
      '../database/seeds/starter_players.json'
    );
    const chosenSeed = seedFilePath ?? defaultSeed;
    this.initDefaultSeasons(chosenSeed);
  }

  private initDefaultSeasons(seedPath: string): void {
    const s2025 = this.createSeasonInternal('2025', 'IPL 2025 Season (Sample Pool)', false);
    const s2026 = this.createSeasonInternal('2026', 'IPL 2026 Season (Sample Pool)', false);
    const s2027 = this.createSeasonInternal('2027', 'IPL 2027 Season (Custom Pool)', false);

    if (!fs.existsSync(seedPath)) return;
    try {
      const rawList = JSON.parse(fs.readFileSync(seedPath, 'utf-8')) as SeedPlayerRaw[];
      for (const seasonId of [s2025.id, s2026.id, s2027.id]) {
        const bucket = this.seasonPlayers.get(seasonId)!;
        for (const item of rawList) {
          const record: PlayerRecord = {
            id: crypto.randomUUID(),
            seasonId,
            ...item,
          };
          bucket.set(record.externalRef.toLowerCase(), record);
        }
      }
    } catch {
      // If seed file is unreadable, leave empty seasons rather than crashing.
    }
  }

  private createSeasonInternal(
    yearLabel: string,
    name: string,
    isOfficialRules: boolean
  ): Omit<SeasonRecord, 'playerCount'> {
    const id = `season-${yearLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const season = {
      id,
      yearLabel,
      name,
      isOfficialRules,
      createdAt: new Date().toISOString(),
    };
    this.seasons.set(id, season);
    this.seasonPlayers.set(id, new Map());
    return season;
  }

  listSeasons(): SeasonRecord[] {
    return Array.from(this.seasons.values()).map((s) => ({
      ...s,
      playerCount: this.seasonPlayers.get(s.id)?.size ?? 0,
    }));
  }

  createSeason(yearLabel: string, name: string): SeasonRecord {
    const cleanLabel = yearLabel.trim();
    const id = `season-${cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    if (this.seasons.has(id)) {
      throw new Error(`Season ${cleanLabel} already exists.`);
    }
    const created = this.createSeasonInternal(cleanLabel, name.trim(), false);
    return { ...created, playerCount: 0 };
  }

  getSeasonOrThrow(seasonId: string): SeasonRecord {
    const s = this.seasons.get(seasonId);
    if (!s) throw new Error(`Season not found: ${seasonId}`);
    return {
      ...s,
      playerCount: this.seasonPlayers.get(s.id)?.size ?? 0,
    };
  }

  queryPlayers(seasonId: string, query: PlayerFilterQuery): PlayerListResponse {
    const season = this.getSeasonOrThrow(seasonId);
    const bucket = this.seasonPlayers.get(seasonId)!;
    const all = Array.from(bucket.values());
    const countries = Array.from(new Set(all.map((p) => p.country))).sort();

    const search = query.search?.trim().toLowerCase() ?? '';
    const filtered = all.filter((p) => {
      if (search) {
        const hay = `${p.fullName} ${p.country} ${p.primaryRole} ${p.battingStyle ?? ''} ${p.bowlingStyle ?? ''}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }

      if (query.segment && query.segment !== 'all') {
        if (query.segment === 'indian' && !p.isIndian) return false;
        if (query.segment === 'overseas' && p.isIndian) return false;
        if (
          (query.segment === 'indian_capped' ||
            query.segment === 'indian_uncapped' ||
            query.segment === 'overseas_capped' ||
            query.segment === 'overseas_uncapped') &&
          p.capStatus !== query.segment
        ) {
          return false;
        }
      }

      if (query.country && query.country !== 'all' && p.country !== query.country) {
        return false;
      }
      if (query.role && p.primaryRole !== query.role) {
        return false;
      }
      if (query.bowlingSubtype && p.bowlingSubtype !== query.bowlingSubtype) {
        return false;
      }
      if (query.auctionSet && p.auctionSet !== query.auctionSet) {
        return false;
      }
      if (
        query.availability &&
        p.availabilityStatus !== query.availability
      ) {
        return false;
      }
      if (typeof query.minBasePriceLakhs === 'number') {
        if (p.basePriceLakhs === null || p.basePriceLakhs < query.minBasePriceLakhs) {
          return false;
        }
      }
      if (typeof query.maxBasePriceLakhs === 'number') {
        if (p.basePriceLakhs === null || p.basePriceLakhs > query.maxBasePriceLakhs) {
          return false;
        }
      }
      if (typeof query.minRating === 'number') {
        if (p.overallRating === null || p.overallRating < query.minRating) {
          return false;
        }
      }
      if (typeof query.maxRating === 'number') {
        if (p.overallRating === null || p.overallRating > query.maxRating) {
          return false;
        }
      }
      return true;
    });

    filtered.sort((a, b) => (b.overallRating ?? 0) - (a.overallRating ?? 0) || a.fullName.localeCompare(b.fullName));

    const pageSize = Math.max(1, Math.min(100, query.pageSize ?? 24));
    const page = Math.max(1, query.page ?? 1);
    const start = (page - 1) * pageSize;

    return {
      season,
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
      countries,
    };
  }

  getPlayerById(playerId: string): PlayerRecord | null {
    for (const bucket of this.seasonPlayers.values()) {
      for (const player of bucket.values()) {
        if (player.id === playerId) return player;
      }
    }
    return null;
  }

  importPlayers(
    seasonId: string,
    format: 'csv' | 'json',
    payload: string | unknown,
    mode: 'skip_duplicates' | 'update_existing' = 'skip_duplicates'
  ): PlayerImportReport {
    this.getSeasonOrThrow(seasonId);
    const bucket = this.seasonPlayers.get(seasonId)!;

    const batch =
      format === 'csv'
        ? parseCsvPlayers(String(payload ?? ''))
        : parseJsonPlayers(payload);

    let added = 0;
    let updated = 0;
    let duplicatesSkipped = 0;
    const errors = [...batch.errors];

    for (const row of batch.validRows) {
      const key = row.externalRef.toLowerCase();
      const existing = bucket.get(key);
      if (existing) {
        if (mode === 'skip_duplicates') {
          duplicatesSkipped += 1;
          continue;
        }
        bucket.set(key, this.mergeSeasonPlayer(existing, row));
        updated += 1;
      } else {
        bucket.set(key, this.toPlayerRecord(seasonId, row));
        added += 1;
      }
    }

    return {
      seasonId,
      added,
      updated,
      duplicatesSkipped,
      errors,
    };
  }

  private toPlayerRecord(seasonId: string, row: ValidatedImportPlayer): PlayerRecord {
    return {
      id: crypto.randomUUID(),
      externalRef: row.externalRef,
      seasonId,
      fullName: row.fullName,
      country: row.country,
      nationality: row.nationality ?? row.country,
      isIndian: row.isIndian,
      capStatus: row.capStatus,
      primaryRole: row.primaryRole,
      bowlingSubtype: row.bowlingSubtype,
      battingStyle: row.battingStyle ?? null,
      bowlingStyle: row.bowlingStyle ?? null,
      dateOfBirth: row.dateOfBirth ?? null,
      intlAppearances: { test: null, odi: null, t20i: null },
      domesticTeams: row.domesticTeams,
      previousIplTeams: row.previousIplTeams,
      auctionSet: row.auctionSet,
      basePriceLakhs: row.basePriceLakhs ?? null,
      availabilityStatus: row.availabilityStatus,
      poolType: row.poolType,
      overallRating: row.overallRating ?? null,
      battingRating: row.battingRating ?? null,
      bowlingRating: row.bowlingRating ?? null,
      fieldingRating: row.fieldingRating ?? null,
      photoUrl: null,
      isLicensedPhoto: false,
      verificationStatus: row.verificationStatus,
      dataSource: row.dataSource,
      lastVerifiedAt: row.lastVerifiedAt ?? null,
    };
  }

  private mergeSeasonPlayer(
    existing: PlayerRecord,
    row: ValidatedImportPlayer
  ): PlayerRecord {
    return {
      ...existing,
      fullName: row.fullName,
      country: row.country,
      nationality: row.nationality ?? row.country,
      isIndian: row.isIndian,
      capStatus: row.capStatus,
      primaryRole: row.primaryRole,
      bowlingSubtype: row.bowlingSubtype,
      battingStyle: row.battingStyle ?? existing.battingStyle,
      bowlingStyle: row.bowlingStyle ?? existing.bowlingStyle,
      dateOfBirth: row.dateOfBirth ?? existing.dateOfBirth,
      auctionSet: row.auctionSet,
      basePriceLakhs: row.basePriceLakhs ?? existing.basePriceLakhs,
      availabilityStatus: row.availabilityStatus,
      poolType: row.poolType,
      overallRating: row.overallRating ?? existing.overallRating,
      battingRating: row.battingRating ?? existing.battingRating,
      bowlingRating: row.bowlingRating ?? existing.bowlingRating,
      fieldingRating: row.fieldingRating ?? existing.fieldingRating,
      verificationStatus: row.verificationStatus,
      dataSource: row.dataSource,
      lastVerifiedAt: row.lastVerifiedAt ?? existing.lastVerifiedAt,
    };
  }

  /**
   * Returns all players in a season (used by Auction & AI engines in Phases 6–7).
   */
  getAllSeasonPlayers(seasonId: string): PlayerRecord[] {
    this.getSeasonOrThrow(seasonId);
    return Array.from(this.seasonPlayers.get(seasonId)!.values());
  }
}
