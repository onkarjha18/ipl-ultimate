# Changelog

All notable changes to **IPL Ultimate** will be documented in this file.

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
