# Project Architecture

This document explains how all the pieces of **IPL Ultimate** fit together, in plain language.

---

## 1. High-Level System Diagram

Think of the game like a real cricket league with three connected parts:

1. **Frontend (Web App):** What players see and click on their laptop or phone.
2. **Backend (Game Referee Server):** The single source of truth that checks every bid, runs AI managers, enforces rules, and broadcasts updates to everyone instantly.
3. **Database (Supabase / PostgreSQL):** The permanent memory where accounts, players, rooms, bids, squads, and match scorecards live.
4. **3D Cricket Game (Godot 4):** The playable stadium experience that downloads the match setup from the backend and reports player inputs back to the server.

```mermaid
flowchart LR
    Web["Web App (React + TS + Vite)"] <-->|"REST + Socket.IO"| Server["Referee Server (Node.js + TS)"]
    Godot["3D Game (Godot 4 + GDScript)"] <-->|"REST + WebSocket/Socket.IO"| Server
    Web <-->|"Auth (JWT)"| Auth["Supabase Auth"]
    Server <-->|"Service Role (Server Only)"| DB[("PostgreSQL (Supabase)")]
    Server --> AI["AI Manager Engine"]
    Server --> Sim["Cricket Match Engine"]
```

> **Simple Rule to Remember:** Never let a player's browser or Godot client directly write an auction bid or final match score to the database. Everything goes through the **Referee Server** first so nobody can cheat or accidentally break data.

---

## 2. Technology Choices & Why We Picked Them

- **React + TypeScript + Vite + Tailwind CSS (`frontend/`):** Fast to build, easy to style for dark sports-game interfaces, responsive on desktop and Android browsers, and TypeScript catches typos before you run the code.
- **Node.js + TypeScript + Socket.IO (`backend/`):** Same language (TypeScript) as the frontend so we can share types, and Socket.IO makes real-time multiplayer rooms (live countdowns, instant bids) simple and reliable.
- **PostgreSQL + Supabase (`database/`):** Real relational database with strict rules (for example, preventing two humans from owning CSK at the same time) plus built-in authentication so we don't have to write password hashing from scratch.
- **Godot 4 + GDScript (`godot-game/`):** Free, open-source 3D game engine that exports to desktop and Android cleanly.
- **Blender (`assets-src/`):** Free 3D modeling tool to create our own original stadium, pitch, cricket equipment, and characters without copyright issues.

---

## 3. Repository Structure

```text
ipl ultimate/
├── frontend/                  # React web client (screens, UI components, Socket.IO client)
│   └── .env.example           # Public config template (safe for browser)
├── backend/                   # Node.js server (Express REST API, Socket.IO, AI, Match Engine)
│   └── .env.example           # Secret config template (server ONLY)
├── database/
│   ├── migrations/            # Versioned SQL schema changes
│   ├── seeds/                 # Clearly labelled sample/verified seed data
│   └── templates/             # CSV/JSON import templates for players
├── shared/                    # Shared TypeScript interfaces, enums, and rule validation
├── godot-game/                # Godot 4 project (3D stadium, players, match scenes)
├── assets-src/                # Blender (.blend) source models and textures
└── docs (*.md)                # Architecture, rules, schema, roadmap, progress docs
```

---

## 4. Security Architecture

| Risk | How We Prevent It |
|---|---|
| Secret keys leaking to browser | `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` live **only** in `backend/.env` (gitignored). Frontend only ever gets the public `ANON` key. |
| Unauthorized room access | Every room has a private join code + server-side membership check. Only room members receive room events. |
| Duplicate team ownership | Both server validation **and** a database `UNIQUE(room_id, team_id)` constraint guarantee no two managers share a franchise. |
| Fake or overspent bids | Server validatespurse, squad size, overseas limit, active player, and minimum increment inside an atomic database transaction. |
| Client-side score cheating | Match outcomes and ball-by-ball scorecards are computed/verified on the server. |
| Simultaneous human + AI control | Server stores an explicit `controller_mode` (`human` or `ai`) per franchise. Only the current active controller's commands are accepted. |
| Invalid file imports | CSV/JSON player imports are validated row-by-row with size limits, schema checks, and duplicate detection. |
| Bad input / crashes | All REST and Socket.IO payloads are validated with a strict schema library (e.g., Zod in Phase 3+) with centralized error handling and structured logs. |

---

## 5. Planned Screens (19 Core Screens)

1. Welcome screen
2. Login and registration
3. Main dashboard
4. Create room
5. Join room
6. Multiplayer lobby
7. Team selection (all 10 franchises, Human/AI/Available badges)
8. Auction waiting room
9. Live auction (auctioneer stage, countdown, bid history, purses, squad drawer)
10. Player profile (full stats, capped/uncapped badge, source & verification date)
11. Team management dashboard
12. Playing XI selection (batting order, bowling rotation, captain, WK, fielding)
13. Tournament dashboard (leaders, Caps, MVP, playoff bracket)
14. Fixtures & schedule
15. Points table (with Net Run Rate)
16. 3D match (launcher + integrated Godot view / WebSocket bridge)
17. Match results & full ball-by-ball scorecard
18. Player statistics & season archive
19. Settings (theme, audio, reconnect timer, rules presets, admin player import)

---

## 6. Web & Android Strategy

We must **not** pretend a desktop web build and a native Android app are identical. Our realistic plan:

| Component | Web (Desktop / Laptop / Mobile Browser) | Native Android |
|---|---|---|
| Management, Lobby, Auction, Stats | Responsive React web app (Tailwind breakpoints, touch-friendly buttons) | Packaged later via **PWA** (quickest) or **Capacitor** wrapper if Play Store APK is wanted |
| 3D Cricket Game | Godot 4 HTML5/Web export (works best on desktop browsers; heavy on older phones) | Godot 4 **native Android export (APK/AAB)** using touch controls & mobile renderer (Vulkan/Compatibility) |
| Shared Data | Same REST API + Socket.IO backend | Same REST API + Socket.IO backend |

This means friends on Android phones can join the live auction in their mobile browser immediately, and later play the 3D match smoothly using the dedicated Godot Android build.

---

## 7. Testing Strategy

We will write automated unit and integration tests (starting as each module is built):
- Team selection & duplicate prevention
- AI assignment only after host lock
- Auction bid validation, budget restrictions, overseas restrictions, unsold re-rounds
- Player purchases & squad building
- Playing XI validation (11 players, overseas limit, WK requirement)
- Cricket match scoring (extras, wickets, overs, target, NRR)
- Tournament points table & playoff seeding
- Disconnect detection, temporary AI takeover, and safe reconnection
- Multi-browser client manual + E2E tests (simulating multiple friends in one room)

---

## 8. Backup, Logging & Reliability

- **Structured Logs:** Backend logs every room transition, bid attempt, rejection reason, AI decision summary, disconnect/reconnect, and match event (without logging secrets or passwords).
- **Database Backups:** Automated daily backups via Supabase PostgreSQL, plus JSON export snapshots of rooms/auctions and season player pools.
- **State Recovery:** If the backend restarts, active rooms, bids, purses, squads, and match states are loaded back from PostgreSQL rather than lost in memory.
