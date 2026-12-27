# Changelog

All notable changes to **IPL Ultimate** will be documented in this file.

## [1.2.0] - 2026-12-28 (Full Live Cloud Integration: Vercel ↔ Render ↔ Supabase)
### Added & Verified
- Created `frontend/src/lib/publicConfig.ts` wiring safe public production defaults (`https://ipl-ultimate-backend.onrender.com`, `https://xiykwrmrkbjwbcgrxqrs.supabase.co`, publishable anon key) while respecting `VITE_*` overrides.
- Connected `api.ts`, `socket.ts`, `supabase.ts`, `playerApi.ts`, `Match3DLaunchScreen.tsx`, and `SettingsScreen.tsx` seamlessly to the live cloud stack.
- Verified live Render `/api/health` (`authMode: "supabase"`, `totalFranchises: 10`), `/api/matches/demo/godot-bundle` (`HTTP 200`), and exact CORS allow-origin for `https://ipl-ultimate-sigma.vercel.app`.

## [1.1.1] - 2026-12-27 (Live Production CORS Fix for `ipl-ultimate-sigma.vercel.app`)
### Fixed
- Skipped calling `http://localhost:4000` from HTTPS production builds when `VITE_API_URL` is unset (`playerApi.ts`, `Match3DLaunchScreen.tsx`), eliminating the CORS console error and connecting immediately to Supabase Postgres.
- Allowed comma-separated `CLIENT_ORIGIN` values (defaulting to local dev + `https://ipl-ultimate-sigma.vercel.app`) in `backend/src/config.ts`.

## [1.1.0] - 2026-12-27 (Live Supabase Player Reads, 12-Set Auction Reorder & Android Touch Controls)
### Added
- Live **Supabase Postgres** public reads fallback inside `frontend/src/lib/playerApi.ts` (`Live Supabase Postgres` badge in `PlayerDatabaseScreen.tsx`) so deployed web clients read real seasons & 195 players directly from Supabase even when the Node backend is offline.
- Host **12-Set Auction Order customizer** (`↑ / ↓` buttons) inside `LiveAuctionPanel.tsx`, passing `setOrder` directly to `host:start_auction`.
- Godot 4 **Android on-screen touch controls** (`godot-game/scripts/TouchControls.gd` wired into `MatchStadium.tscn`).
- Verified `frontend` build (`0 errors`, 874ms) and `backend` typecheck (`0 errors`).

## [1.0.3] - 2026-12-27 (Production Deployment Kit & Docker Runtime Fix)
### Added & Fixed
- Fixed backend production `start` script (`tsx src/server.ts`) and moved `tsx` to runtime `dependencies` so `@shared` resolves properly outside dev mode.
- Added monorepo-ready `backend/Dockerfile`, one-click `render.yaml`, and beginner-friendly `DEPLOYMENT.md`.
- Verified `backend` `tsc` build and Vite live `.env.local` auto-restart.

## [1.0.2] - 2026-12-27 (Live Supabase Schema & Seed + Vercel Project Setup)
### Added & Verified
- Applied hardened `001_initial_schema.sql` (23 tables, RLS enabled on all 23, `TO anon, authenticated` reference policies) to live Supabase Postgres 17 (`xiykwrmrkbjwbcgrxqrs`).
- Seeded 10 franchises, 5 AI strategies, 3 seasons, 195 real capped/uncapped cricketers, and 585 `season_players` rows (`database/seeds/001_seed_supabase.sql`).
- Verified Supabase security advisors (0 errors / 0 warnings).
- Created Vercel project `ipl-ultimate` with public Supabase publishable env vars and added `frontend/vercel.json`.

## [1.0.1] - 2026-12-27 (Live E2E Browser QA & UI Polish)
### Fixed
- Fixed top navbar horizontal overflow/wrapping on laptop & tablet widths (`Navbar.tsx`).
- Updated stale `"Live Auction unlocks in Phase 6!"` copy in `TeamSelectionPanel.tsx`.
- Added `role="dialog"`, bowling figures (`O-R-W`), and recent ball-by-ball commentary inside the match scorecard modal (`SeasonHubScreen.tsx`).
- Added accessible `aria-label` to the Godot launch copy button (`Match3DLaunchScreen.tsx`).
- Verified all 8 end-to-end flows live in browser (`localhost:5173` <-> `localhost:4000`) with **0 console errors**.

## [1.0.0-alpha] - 2026-12-27 (Phases 11–15: Godot 4 3D Prototype, Bridge, Smoke Test & Release)
### Added
- Godot 4.3 project (`godot-game/`): `project.godot`, `scenes/MatchStadium.tscn`, `MatchConfigLoader.gd`, `BallPhysics.gd`, `CricketMatchController.gd`, `MultiplayerMatchClient.gd`, and `ANDROID_EXPORT.md`.
- Blender pipeline guide (`assets-src/README_BLENDER_PIPELINE.md`).
- Backend `GET /api/matches/demo/godot-bundle` bridge returning real Playing XIs, colors, venue & pitch.
- Frontend `Match3DLaunchScreen.tsx` and updated Dashboard (all modules active, zero dead buttons).
- Live HTTP smoke test (`godotBundleAndSmoke.test.ts`).
- Full verification: **8/8 Vitest test files (20/20 tests) passed**, `backend` typecheck 0 errors, `frontend` production build 0 errors (867ms).

## [0.10.0] - 2026-12-27 (Phases 8–10: Squad, Tournament & Ball-by-Ball Match Engine — Verified)
### Added
- `shared/src/tournament.ts`, `backend/src/squad/squadManager.ts`, `backend/src/match/cricketEngine.ts`, `backend/src/tournament/tournamentEngine.ts`.
- `POST /api/tournament/demo-simulate` endpoint simulating full 10-team league + playoffs from the real starter player pool.
- `frontend/src/components/SeasonHubScreen.tsx` with Champion, Orange/Purple Cap, MVP, Points Table with NRR, Playoff Bracket, and Match Scorecard modal.
- Tests: `squadAndTournament.test.ts` and `cricketEngine.test.ts` (all 7/7 files, 18/18 tests passing; clean frontend & backend builds).

## [0.7.1] - 2026-12-27 (Verified Build & Test Pass for Phases 2–7)
### Fixed & Verified
- Added `backend/vitest.config.ts` with `@shared` path alias.
- Fixed TypeScript narrowing in `frontend/src/lib/supabase.ts`.
- Fixed `maxOverseasPlayingXI` fixture value in `backend/src/__tests__/auctionEngine.test.ts`.
- Verified `backend` typecheck (0 errors), `vitest` (5/5 files, 14/14 tests passing), and `frontend` production build (`tsc -b && vite build`, 0 errors).

## [0.7.0-dev] - 2026-12-27 (Phases 6 & 7: Live Auction & Intelligent AI — Pending Build/Test)
### Added
- `shared/src/auction.ts` with 12-set order, increment ladder, custom fallback base price helper, and snapshot types.
- `backend/src/auction/auctionEngine.ts` server-authoritative auction engine with full bid/reserve/overseas/duplicate validation and unsold return rounds.
- `backend/src/ai/aiAuctionManager.ts` 9-step intelligent AI bidding strategy across 5 personalities.
- Single-authority disconnect AI takeover and safe human reclaim (`activateTemporaryAiTakeover`, `reclaimHumanControl`).
- `LiveAuctionPanel.tsx` live broadcast auction UI integrated in `LobbyScreen.tsx`.
- Automated Vitest suites: `auctionEngine.test.ts` and `aiManager.test.ts`.

## [0.5.0-dev] - 2026-12-27 (Phase 5: Real Player Database & Profiles — Pending Build/Test)
### Added
- `database/migrations/001_initial_schema.sql` full PostgreSQL/Supabase relational schema.
- `database/templates/players_import_template.csv` & `.json`.
- `database/seeds/starter_players.json` with 195 real Indian & overseas capped/uncapped cricketers across 16 countries (zero fabricated stats/prices/caps).
- Season-isolated `PlayerStore`, CSV/JSON bulk importer with duplicate detection, REST endpoints, and `playerStore.test.ts`.
- `PlayerDatabaseScreen.tsx` and `PlayerProfileModal.tsx` with offline sample fallback and provenance labeling.

## [0.4.0-dev] - 2026-12-27 (Phase 4: 10-Team Selection & AI Assignment — Pending Build/Test)
### Added
- Atomic team selection, team switching, duplicate ownership prevention (`TEAM_ALREADY_TAKEN`), and host-only lock + AI assignment with varied strategies.
- REST routes (`/api/rooms/:roomId/select-team`, `/api/rooms/:roomId/lock-teams`) and Socket.IO events (`team:select`, `host:lock_teams`, `team:updated`).
- `TeamSelectionPanel.tsx` integrated cleanly inside `LobbyScreen.tsx` with clear Human / AI / Available / Selected badges.
- `teamSelection.test.ts` testing all splits from 1 human (9 AI) to 10 humans (0 AI).

## [0.3.0-dev] - 2026-12-27 (Phase 3: Private Rooms & Multiplayer Lobby — Pending Build/Test)
### Added
- `shared/src/rooms.ts` with room snapshot, participant, team state, and validation helpers.
- `backend/` Express + TypeScript + Socket.IO server (`config`, `logger`, `auth`, `roomCode`, `validation`, `roomStore`, `app`, `server`) + `roomStore.test.ts`.
- `frontend/` `CreateRoomScreen`, `JoinRoomScreen`, `LobbyScreen`, `api.ts`, and `socket.ts` wired to Dashboard & App shell.
- Pending live verification & test execution once Node.js LTS is installed.

## [0.2.0-dev] - 2026-12-27 (Phase 2: Web App Source — Pending Build/Test)
### Added
- `shared/` TypeScript package with all 10 franchises, `getAiTeamCount()`, rule types, cap status types, and 12 auction set labels.
- `frontend/` React + TypeScript + Vite + Tailwind CSS application shell: Welcome, Login/Register (Supabase + Local Preview Mode), Main Dashboard, Interactive 10-Franchises Preview with original SVG shield crests, and Settings screen.
- Pending verification once Node.js LTS and Git are installed.

## [0.1.0] - 2026-12-27 (Phase 1: Architecture & Documentation)
### Added
- Monorepo folder structure (`frontend/`, `backend/`, `database/`, `shared/`, `godot-game/`, `assets-src/`).
- `.gitignore` protecting secrets, `node_modules`, Godot cache, and Blender backups.
- Safe environment templates (`frontend/.env.example`, `backend/.env.example`).
- Complete 13-file documentation suite covering architecture, 15-phase roadmap, task checklist, PostgreSQL/Supabase schema, game rules, capped & uncapped real player database & import pipeline, intelligent AI manager & disconnect takeover, multiplayer protocol, REST/Socket.IO contracts, and Godot 4 + Blender integration plan.
