import {
  AUCTION_SET_LABELS,
  CAP_STATUS_LABELS,
  ROLE_LABELS,
  countryToFlagEmoji,
  type AuctionSetKey,
  type AvailabilityStatus,
  type PlayerFilterQuery,
  type PlayerRecord,
  type PlayerRole,
  type SeasonRecord,
} from '@shared';
import { Database, Filter, Search, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchPlayersWithFallback,
  fetchSeasonsWithFallback,
  importPlayersApi,
} from '../lib/playerApi';
import { PlayerProfileModal } from './PlayerProfileModal';

export function PlayerDatabaseScreen() {
  const { user } = useAuth();
  const [seasons, setSeasons] = useState<SeasonRecord[]>([]);
  const [seasonId, setSeasonId] = useState('season-2027');
  const [dataSourceMode, setDataSourceMode] = useState<'server' | 'supabase' | 'offline'>('offline');
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PlayerRecord | null>(null);

  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<NonNullable<PlayerFilterQuery['segment']>>('all');
  const [country, setCountry] = useState('all');
  const [role, setRole] = useState<'all' | PlayerRole>('all');
  const [bowlingSubtype, setBowlingSubtype] = useState<'all' | 'fast' | 'spin'>('all');
  const [auctionSet, setAuctionSet] = useState<'all' | AuctionSetKey>('all');
  const [availability, setAvailability] = useState<'all' | AvailabilityStatus>('all');
  const [minRating, setMinRating] = useState(0);

  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [importMessage, setImportMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetchSeasonsWithFallback().then((res) => {
      setSeasons(res.seasons);
      setDataSourceMode(res.source);
      if (res.seasons.length > 0 && !res.seasons.some((s) => s.id === seasonId)) {
        const latest = res.seasons[res.seasons.length - 1];
        setSeasonId(latest.id);
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    const filter: PlayerFilterQuery = {
      search: search || undefined,
      segment,
      country: country === 'all' ? undefined : country,
      role: role === 'all' ? undefined : role,
      bowlingSubtype: bowlingSubtype === 'all' ? undefined : bowlingSubtype,
      auctionSet: auctionSet === 'all' ? undefined : auctionSet,
      availability: availability === 'all' ? undefined : availability,
      minRating: minRating > 0 ? minRating : undefined,
      page,
      pageSize: 24,
    };
    void fetchPlayersWithFallback(seasonId, filter).then((res) => {
      if (!active) return;
      setPlayers(res.items);
      setTotal(res.total);
      setCountries(res.countries);
      setDataSourceMode(res.source);
    });
    return () => {
      active = false;
    };
  }, [seasonId, search, segment, country, role, bowlingSubtype, auctionSet, availability, minRating, page]);

  async function handleImport() {
    if (!user) {
      setImportMessage('Sign in first to import players into the backend server.');
      return;
    }
    setImportMessage(null);
    try {
      const payload =
        importFormat === 'json' ? JSON.parse(importText) : importText;
      const report = await importPlayersApi(
        user,
        seasonId,
        importFormat,
        payload,
        'skip_duplicates'
      );
      setImportMessage(
        `Added ${report.added}, skipped ${report.duplicatesSkipped} duplicate(s), ${report.errors.length} error(s).`
      );
      setPage(1);
    } catch (err) {
      setImportMessage(err instanceof Error ? err.message : 'Import failed (is backend running?).');
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / 24));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gold-300">
              <Database className="h-3.5 w-3.5" />
              {total} Players Matched
            </span>
            <span
              className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                dataSourceMode === 'server' || dataSourceMode === 'supabase'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {dataSourceMode === 'server'
                ? 'Live Backend Pool'
                : dataSourceMode === 'supabase'
                  ? 'Live Supabase Postgres'
                  : 'Offline Sample Pool (No Fake Stats)'}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            International Player Database
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Search Indian &amp; overseas <strong>capped and uncapped</strong> cricketers. Unverified
            stats, caps, DOB, and auction base prices stay intentionally blank until you import
            verified season records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={seasonId}
            onChange={(e) => {
              setSeasonId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/15 bg-stadium-900 px-3.5 py-2 text-sm font-semibold text-white outline-none focus:border-gold-500/60"
            aria-label="Select season"
          >
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowImport((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            <Upload className="h-4 w-4" />
            Import CSV / JSON
          </button>
        </div>
      </div>

      {showImport && (
        <div className="mt-5 stadium-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-white">Bulk Player Import</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setImportFormat('csv')}
                className={`rounded-lg px-3 py-1 text-xs font-bold uppercase ${
                  importFormat === 'csv' ? 'bg-gold-500/20 text-gold-300' : 'bg-white/5 text-slate-400'
                }`}
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() => setImportFormat('json')}
                className={`rounded-lg px-3 py-1 text-xs font-bold uppercase ${
                  importFormat === 'json' ? 'bg-gold-500/20 text-gold-300' : 'bg-white/5 text-slate-400'
                }`}
              >
                JSON
              </button>
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Paste rows matching <code className="text-slate-200">database/templates/</code>.
            Duplicates are automatically detected by <code>external_ref</code>.
          </p>
          <textarea
            rows={5}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={
              importFormat === 'csv'
                ? 'external_ref,full_name,country,nationality,is_indian,cap_status,...'
                : '[{"externalRef":"IND-NEW-1","fullName":"..."}]'
            }
            className="mt-3 w-full rounded-xl border border-white/10 bg-stadium-950 p-3 font-mono text-xs text-white outline-none focus:border-gold-500/60"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleImport()}
              className="rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-4 py-2 text-xs font-bold text-stadium-950"
            >
              Validate &amp; Import to Selected Season
            </button>
            {importMessage && <span className="text-xs text-amber-200">{importMessage}</span>}
          </div>
        </div>
      )}

      <section className="mt-6 stadium-card p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Filter className="h-4 w-4 text-gold-400" />
          Search &amp; Filters
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search player name, country, batting/bowling style..."
              className="w-full rounded-xl border border-white/10 bg-stadium-950 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-gold-500/60"
            />
          </div>

          <select
            value={segment}
            onChange={(e) => {
              setSegment(e.target.value as NonNullable<PlayerFilterQuery['segment']>);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="all">All Players</option>
            <option value="indian">Indian (All)</option>
            <option value="overseas">Overseas (All)</option>
            <option value="indian_capped">Indian Capped</option>
            <option value="indian_uncapped">Indian Uncapped</option>
            <option value="overseas_capped">Overseas Capped</option>
            <option value="overseas_uncapped">Overseas Uncapped</option>
          </select>

          <select
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="all">All Countries ({countries.length})</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {countryToFlagEmoji(c)} {c}
              </option>
            ))}
          </select>

          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value as 'all' | PlayerRole);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="all">All Roles</option>
            <option value="batter">Batter</option>
            <option value="bowler">Bowler</option>
            <option value="all_rounder">All-rounder</option>
            <option value="wicketkeeper">Wicketkeeper</option>
          </select>

          <select
            value={bowlingSubtype}
            onChange={(e) => {
              setBowlingSubtype(e.target.value as 'all' | 'fast' | 'spin');
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="all">Any Bowling Type</option>
            <option value="fast">Fast Bowler</option>
            <option value="spin">Spin Bowler</option>
          </select>

          <select
            value={auctionSet}
            onChange={(e) => {
              setAuctionSet(e.target.value as 'all' | AuctionSetKey);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="all">All 12 Auction Sets</option>
            {Object.entries(AUCTION_SET_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value as 'all' | AvailabilityStatus);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-stadium-950 px-3 py-2 text-sm text-white outline-none focus:border-gold-500/60"
          >
            <option value="all">Any Availability</option>
            <option value="available">Available</option>
            <option value="retained">Retained</option>
            <option value="injured">Injured</option>
            <option value="unavailable">Unavailable</option>
            <option value="unverified">Unverified</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <label className="flex items-center gap-3 text-slate-300">
            <span>Min Game Rating:</span>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPage(1);
              }}
              className="w-40 accent-amber-400"
            />
            <span className="font-bold text-gold-400">{minRating === 0 ? 'Any' : `${minRating}+`}</span>
          </label>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {players.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected(p)}
            className="stadium-card flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-gold-400/50"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-lg">{countryToFlagEmoji(p.country)}</span>
                <span className="rounded-lg bg-gold-500/15 px-2 py-0.5 font-display text-sm font-bold text-gold-300">
                  {p.overallRating ?? '—'}
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-white">{p.fullName}</h3>
              <div className="mt-0.5 text-xs text-slate-400">
                {p.country} &middot; {ROLE_LABELS[p.primaryRole]}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  p.capStatus.startsWith('indian')
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-sky-500/15 text-sky-300'
                }`}
              >
                {CAP_STATUS_LABELS[p.capStatus]}
              </span>
              <span className="ml-auto text-[10px] uppercase tracking-wide text-slate-500">
                {p.basePriceLakhs === null ? 'Unverified' : `Rs ${p.basePriceLakhs}L`}
              </span>
            </div>
          </button>
        ))}
      </section>

      <div className="mt-6 flex items-center justify-center gap-3 text-sm">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="rounded-xl border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/5 disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-slate-400">
          Page <strong className="text-white">{page}</strong> of {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="rounded-xl border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/5 disabled:opacity-40"
        >
          Next
        </button>
      </div>

      {selected && <PlayerProfileModal player={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
