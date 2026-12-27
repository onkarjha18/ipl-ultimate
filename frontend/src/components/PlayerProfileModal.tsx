import {
  AUCTION_SET_LABELS,
  CAP_STATUS_LABELS,
  ROLE_LABELS,
  countryToFlagEmoji,
  type PlayerRecord,
} from '@shared';
import { AlertTriangle, ShieldCheck, User, X } from 'lucide-react';

interface PlayerProfileModalProps {
  player: PlayerRecord;
  onClose: () => void;
}

function RatingBar({ label, value, color }: { label: string; value: number | null; color: string }) {
  const safeVal = value ?? 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-bold text-white">{value === null ? 'N/A' : `${value} / 100`}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${safeVal}%` }} />
      </div>
    </div>
  );
}

export function PlayerProfileModal({ player, onClose }: PlayerProfileModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={player.fullName}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-stadium-900 p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border border-white/10 p-2 text-slate-400 hover:bg-white/5 hover:text-white"
          aria-label="Close player profile"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-gold-500/30 bg-gradient-to-br from-stadium-800 to-stadium-950 text-gold-400">
            <User className="h-12 w-12" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gold-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gold-300">
                {CAP_STATUS_LABELS[player.capStatus]}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                {ROLE_LABELS[player.primaryRole]}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                {AUCTION_SET_LABELS[player.auctionSet]}
              </span>
            </div>

            <h2 className="mt-2 font-display text-3xl font-bold text-white">{player.fullName}</h2>
            <p className="mt-0.5 text-sm text-slate-300">
              {countryToFlagEmoji(player.country)} {player.country} &middot; ID:{' '}
              <code className="text-xs text-slate-400">{player.externalRef}</code>
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-3.5">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">Batting Style</div>
            <div className="mt-1 text-sm font-semibold text-white">
              {player.battingStyle ?? 'Unverified'}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-3.5">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">Bowling Style</div>
            <div className="mt-1 text-sm font-semibold text-white">
              {player.bowlingStyle ?? 'Unverified'}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-3.5">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">
              Auction Base Price
            </div>
            <div className="mt-1 text-sm font-semibold text-gold-300">
              {player.basePriceLakhs === null
                ? 'Unverified (Import Needed)'
                : `Rs ${player.basePriceLakhs} L`}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-stadium-950/60 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
              Custom Game Simulation Ratings
            </h3>
            <span className="text-[11px] text-slate-500">Not official real-world stats</span>
          </div>
          <div className="space-y-3">
            <RatingBar label="Overall" value={player.overallRating} color="bg-gold-400" />
            <RatingBar label="Batting" value={player.battingRating} color="bg-emerald-400" />
            <RatingBar label="Bowling" value={player.bowlingRating} color="bg-sky-400" />
            <RatingBar label="Fielding" value={player.fieldingRating} color="bg-amber-400" />
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-3.5 text-xs">
            <div className="font-semibold uppercase tracking-wide text-slate-400">
              International Appearances
            </div>
            <div className="mt-1.5 text-slate-300">
              Test: {player.intlAppearances.test ?? 'Unverified'} &middot; ODI:{' '}
              {player.intlAppearances.odi ?? 'Unverified'} &middot; T20I:{' '}
              {player.intlAppearances.t20i ?? 'Unverified'}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-stadium-950/60 p-3.5 text-xs">
            <div className="font-semibold uppercase tracking-wide text-slate-400">
              Availability &amp; Pool Type
            </div>
            <div className="mt-1.5 text-slate-300">
              Status: <strong className="capitalize text-white">{player.availabilityStatus}</strong>{' '}
              &middot; Pool: <strong className="text-white">{player.poolType.replace('_', ' ')}</strong>
            </div>
          </div>
        </div>

        <div
          className={`mt-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
            player.verificationStatus === 'verified'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
          }`}
        >
          {player.verificationStatus === 'verified' ? (
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            <strong>Provenance ({player.verificationStatus}):</strong> {player.dataSource}
            <div className="mt-0.5 opacity-80">
              Last verified: {player.lastVerifiedAt ?? 'Not yet verified'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
