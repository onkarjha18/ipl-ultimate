import { FRANCHISES, TOTAL_FRANCHISES, type FranchiseCode, type RoomSnapshot } from '@shared';
import { Bot, CheckCircle2, Lock, UserCheck } from 'lucide-react';
import { FranchiseCrest } from './FranchiseCrest';

interface TeamSelectionPanelProps {
  room: RoomSnapshot;
  currentUserId: string;
  isHost: boolean;
  connected: boolean;
  onSelectTeam: (teamCode: FranchiseCode) => void;
  onLockTeams: () => void;
}

export function TeamSelectionPanel({
  room,
  currentUserId,
  isHost,
  connected,
  onSelectTeam,
  onLockTeams,
}: TeamSelectionPanelProps) {
  const humanTeams = room.teams.filter((t) => t.ownershipType === 'human');
  const aiTeams = room.teams.filter((t) => t.ownershipType === 'ai');
  const availableTeams = room.teams.filter((t) => t.ownershipType === 'available');
  const allHumansPicked = room.participants.every((p) => Boolean(p.selectedTeamCode));

  return (
    <div className="mt-6 border-t border-white/10 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            {room.teamsLocked
              ? 'Franchise Ownership Locked (Ready for Auction)'
              : 'Select Your Franchise'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {room.teamsLocked
              ? 'All 10 franchises are now assigned between human and AI managers.'
              : 'Pick any available franchise. Unselected franchises stay available until the host locks teams and assigns AI.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">
            <UserCheck className="h-3.5 w-3.5" />
            {humanTeams.length} Human
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-sky-300">
            <Bot className="h-3.5 w-3.5" />
            {aiTeams.length} AI
          </span>
          {!room.teamsLocked && (
            <span className="rounded-full bg-white/10 px-3 py-1 text-slate-300">
              {availableTeams.length} Available
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {FRANCHISES.map((franchise) => {
          const state = room.teams.find((t) => t.teamCode === franchise.code);
          const isMine = state?.ownerUserId === currentUserId;
          const takenByOther =
            state?.ownershipType === 'human' && state.ownerUserId !== currentUserId;
          const isAi = state?.ownershipType === 'ai';
          const canClick = connected && !room.teamsLocked && !takenByOther;

          let badgeLabel = 'Available';
          let badgeClasses = 'bg-white/10 text-slate-300';
          if (isMine) {
            badgeLabel = 'Your Team';
            badgeClasses = 'bg-gold-500/20 text-gold-300 ring-1 ring-gold-500/40';
          } else if (takenByOther) {
            badgeLabel = 'Selected';
            badgeClasses = 'bg-emerald-500/15 text-emerald-300';
          } else if (isAi) {
            badgeLabel = 'AI Controlled';
            badgeClasses = 'bg-sky-500/15 text-sky-300';
          }

          return (
            <button
              key={franchise.code}
              type="button"
              disabled={!canClick}
              onClick={() => onSelectTeam(franchise.code)}
              className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                isMine
                  ? 'border-gold-400/70 bg-gold-500/10 shadow-lg shadow-amber-500/10'
                  : takenByOther
                    ? 'cursor-not-allowed border-emerald-500/25 bg-emerald-500/[0.04]'
                    : isAi
                      ? 'cursor-not-allowed border-sky-500/25 bg-sky-500/[0.05]'
                      : 'border-white/10 bg-stadium-950/60 hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-stadium-900'
              }`}
              style={{ borderTopWidth: '3px', borderTopColor: franchise.primaryColor }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <FranchiseCrest franchise={franchise} size="sm" />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeClasses}`}
                  >
                    {badgeLabel}
                  </span>
                </div>
                <div className="mt-3 font-display text-sm font-bold leading-snug text-white">
                  {franchise.name}
                </div>
                <div className="text-[11px] text-slate-400">{franchise.homeCity}</div>
              </div>

              <div className="mt-3 border-t border-white/5 pt-2.5 text-xs">
                {state?.ownershipType === 'human' && (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {state.ownerDisplayName}
                  </span>
                )}
                {state?.ownershipType === 'ai' && (
                  <span className="inline-flex items-center gap-1 font-medium text-sky-300">
                    <Bot className="h-3.5 w-3.5" />
                    {state.aiManagerName ?? 'AI Manager'}
                  </span>
                )}
                {state?.ownershipType === 'available' && (
                  <span className="text-slate-400 group-hover:text-gold-300">
                    {room.teamsLocked ? 'Locked' : 'Click to claim'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {!room.teamsLocked && isHost && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-500/20 bg-gold-500/5 p-4">
          <div className="text-xs text-slate-300">
            {allHumansPicked ? (
              <span>
                All connected managers picked a franchise. Locking now assigns the remaining{' '}
                <strong>{availableTeams.length}</strong> franchise(s) to AI (total{' '}
                <strong>{TOTAL_FRANCHISES}</strong>).
              </span>
            ) : (
              <span className="text-amber-300">
                Waiting for every human manager to choose a franchise before locking.
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!connected || !allHumansPicked}
            onClick={onLockTeams}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-stadium-950 transition hover:brightness-110 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            Lock Teams &amp; Assign AI
          </button>
        </div>
      )}

      {room.teamsLocked && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <span className="inline-flex items-center gap-2 font-semibold">
            <Lock className="h-4 w-4" />
            Auction Waiting Room — All 10 teams locked ({humanTeams.length} Human + {aiTeams.length}{' '}
            AI). Live Auction unlocks in Phase 6!
          </span>
        </div>
      )}
    </div>
  );
}
