import { z } from 'zod';

const importPlayerSchema = z.object({
  externalRef: z.string().trim().min(2).max(120),
  fullName: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(60),
  nationality: z.string().trim().min(2).max(60).optional(),
  isIndian: z.boolean(),
  capStatus: z.enum([
    'indian_capped',
    'indian_uncapped',
    'overseas_capped',
    'overseas_uncapped',
  ]),
  primaryRole: z.enum(['batter', 'bowler', 'all_rounder', 'wicketkeeper']),
  bowlingSubtype: z.enum(['fast', 'medium', 'spin', 'none']).default('none'),
  battingStyle: z.string().trim().max(60).nullable().optional(),
  bowlingStyle: z.string().trim().max(60).nullable().optional(),
  dateOfBirth: z.string().trim().max(20).nullable().optional(),
  domesticTeams: z.array(z.string()).default([]),
  previousIplTeams: z.array(z.string()).default([]),
  auctionSet: z.enum([
    'marquee',
    'capped_batters',
    'capped_bowlers',
    'capped_all_rounders',
    'capped_wicketkeepers',
    'uncapped_indian_batters',
    'uncapped_indian_bowlers',
    'uncapped_indian_all_rounders',
    'uncapped_indian_wicketkeepers',
    'overseas_emerging',
    'accelerated',
    'unsold',
  ]),
  basePriceLakhs: z.number().int().positive().max(5000).nullable().optional(),
  availabilityStatus: z
    .enum(['available', 'retained', 'injured', 'unavailable', 'unverified'])
    .default('unverified'),
  poolType: z
    .enum(['official_registered', 'custom_expanded', 'sample_pool'])
    .default('custom_expanded'),
  overallRating: z.number().int().min(1).max(100).nullable().optional(),
  battingRating: z.number().int().min(1).max(100).nullable().optional(),
  bowlingRating: z.number().int().min(1).max(100).nullable().optional(),
  fieldingRating: z.number().int().min(1).max(100).nullable().optional(),
  verificationStatus: z.enum(['verified', 'unverified', 'sample']).default('unverified'),
  dataSource: z.string().trim().min(2).max(400),
  lastVerifiedAt: z.string().trim().max(20).nullable().optional(),
});

export type ValidatedImportPlayer = z.infer<typeof importPlayerSchema>;

export interface ParsedImportBatch {
  validRows: ValidatedImportPlayer[];
  errors: { row: number; message: string }[];
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function toNullableInt(raw: string | undefined): number | null {
  if (!raw || raw.trim() === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? Math.round(num) : null;
}

function toBool(raw: string | undefined): boolean {
  return raw?.trim().toLowerCase() === 'true' || raw?.trim() === '1';
}

export function parseCsvPlayers(csvText: string): ParsedImportBatch {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      validRows: [],
      errors: [{ row: 1, message: 'CSV must include a header row and at least one player row.' }],
    };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const validRows: ValidatedImportPlayer[] = [];
  const errors: { row: number; message: string }[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    const map = new Map<string, string>();
    headers.forEach((h, idx) => map.set(h, cols[idx] ?? ''));

    const candidate = {
      externalRef: map.get('external_ref') || map.get('externalref') || '',
      fullName: map.get('full_name') || map.get('fullname') || '',
      country: map.get('country') || '',
      nationality: map.get('nationality') || map.get('country') || '',
      isIndian: toBool(map.get('is_indian') || map.get('isindian')),
      capStatus: map.get('cap_status') || map.get('capstatus') || '',
      primaryRole: map.get('primary_role') || map.get('primaryrole') || '',
      bowlingSubtype: map.get('bowling_subtype') || map.get('bowlingsubtype') || 'none',
      battingStyle: map.get('batting_style') || map.get('battingstyle') || null,
      bowlingStyle: map.get('bowling_style') || map.get('bowlingstyle') || null,
      dateOfBirth: map.get('date_of_birth') || map.get('dateofbirth') || null,
      domesticTeams: [],
      previousIplTeams: [],
      auctionSet: map.get('auction_set') || map.get('auctionset') || '',
      basePriceLakhs: toNullableInt(map.get('base_price_lakhs') || map.get('basepricelakhs')),
      availabilityStatus:
        map.get('availability_status') || map.get('availabilitystatus') || 'unverified',
      poolType: map.get('pool_type') || map.get('pooltype') || 'custom_expanded',
      overallRating: toNullableInt(map.get('overall_rating') || map.get('overallrating')),
      battingRating: toNullableInt(map.get('batting_rating') || map.get('battingrating')),
      bowlingRating: toNullableInt(map.get('bowling_rating') || map.get('bowlingrating')),
      fieldingRating: toNullableInt(map.get('fielding_rating') || map.get('fieldingrating')),
      verificationStatus:
        map.get('verification_status') || map.get('verificationstatus') || 'unverified',
      dataSource: map.get('data_source') || map.get('datasource') || '',
      lastVerifiedAt: map.get('last_verified_at') || map.get('lastverifiedat') || null,
    };

    const parsed = importPlayerSchema.safeParse(candidate);
    if (!parsed.success) {
      errors.push({
        row: i + 1,
        message: parsed.error.issues[0]?.message ?? 'Invalid CSV row.',
      });
    } else {
      validRows.push(parsed.data);
    }
  }

  return { validRows, errors };
}

export function parseJsonPlayers(rows: unknown): ParsedImportBatch {
  if (!Array.isArray(rows)) {
    return {
      validRows: [],
      errors: [{ row: 1, message: 'JSON import must be an array of player objects.' }],
    };
  }
  const validRows: ValidatedImportPlayer[] = [];
  const errors: { row: number; message: string }[] = [];

  rows.forEach((row, idx) => {
    const parsed = importPlayerSchema.safeParse(row);
    if (!parsed.success) {
      errors.push({
        row: idx + 1,
        message: parsed.error.issues[0]?.message ?? 'Invalid player object.',
      });
    } else {
      validRows.push(parsed.data);
    }
  });

  return { validRows, errors };
}
