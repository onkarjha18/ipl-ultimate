# IPL Ultimate

> **A realistic, multiplayer IPL-style cricket franchise management, live auction, tournament, and 3D cricket game.**

IPL Ultimate is **not** a fantasy cricket app or score-prediction website. It is a playable franchise game where **1 to 10 human managers** and **AI managers** (always totaling **exactly 10 franchises**) compete in a real-time auction, build squads from a large, verified database of Indian and overseas **capped and uncapped** cricketers, manage Playing XIs, play a full league + playoffs tournament, and step onto the field in a **Godot 4 3D cricket game**.

---

## Core Highlights

- **Always 10 Franchises:** CSK, MI, RCB, KKR, SRH, RR, DC, PBKS, GT, LSG. Between 1 and 10 humans can join; all unselected teams are automatically controlled by AI after the host locks team selection.
- **Private Multiplayer Rooms:** Host creates a room with a unique code (for example `IPL2027`), controls the session, handles disconnections safely with temporary AI takeover and reconnection.
- **Comprehensive Real Player Database:** Indian and overseas **capped and uncapped** players with strict data provenance (no fabricated stats, no fake prices, season-specific records, CSV/JSON bulk import).
- **Live Server-Validated Auction:** Configurable purses, squad sizes, overseas limits, bid increments, countdowns, unsold re-rounds, retention/RTM options, and smart AI managers with distinct personalities.
- **Full Tournament & Match Engine:** Fixtures, points table, Net Run Rate (NRR), Orange/Purple Caps, MVP, Qualifier 1, Eliminator, Qualifier 2, Final, ball-by-ball engine with auto-sim first.
- **3D Cricket Game (Godot 4 + Blender):** Phased progression from a playable 1-over prototype -> 2 innings -> 5 overs -> full T20, with original 3D assets and server-authoritative multiplayer matches.
- **Web + Android Strategy:** Responsive web app for desktop, laptop, Android phones/tablets, plus a dedicated Godot 4 native export plan for Android.

---

## The 10 Franchises

| # | Franchise | Abbr | Placeholder Brand Note |
|---|---|---|---|
| 1 | Chennai Super Kings | `CSK` | Original franchise-inspired artwork unless officially licensed |
| 2 | Mumbai Indians | `MI` | Original franchise-inspired artwork unless officially licensed |
| 3 | Royal Challengers Bengaluru | `RCB` | Original franchise-inspired artwork unless officially licensed |
| 4 | Kolkata Knight Riders | `KKR` | Original franchise-inspired artwork unless officially licensed |
| 5 | Sunrisers Hyderabad | `SRH` | Original franchise-inspired artwork unless officially licensed |
| 6 | Rajasthan Royals | `RR` | Original franchise-inspired artwork unless officially licensed |
| 7 | Delhi Capitals | `DC` | Original franchise-inspired artwork unless officially licensed |
| 8 | Punjab Kings | `PBKS` | Original franchise-inspired artwork unless officially licensed |
| 9 | Gujarat Titans | `GT` | Original franchise-inspired artwork unless officially licensed |
| 10 | Lucknow Super Giants | `LSG` | Original franchise-inspired artwork unless officially licensed |

---

## Tech Stack

| Layer | Technology | Purpose (Simple Explanation) |
|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | The website screens (lobby, team pick, auction room, squad, tournament) |
| Backend | Node.js, TypeScript, Socket.IO | The "referee" server that validates bids, runs AI, and syncs all friends live |
| Database & Auth | PostgreSQL, Supabase Auth & DB | Saves accounts, rooms, players, bids, squads, matches, and history |
| 3D Game | Godot 4, GDScript | The playable 3D cricket stadium, batting, bowling, fielding, and cameras |
| 3D Assets | Blender | Original 3D stadiums, pitches, bats, balls, and character models |
| Version Control | Git, GitHub | Tracks every change so we can undo mistakes and collaborate safely |

---

## Project Folder Structure

```text
ipl ultimate/
├── frontend/                  # React + TypeScript + Vite + Tailwind CSS
├── backend/                   # Node.js + TypeScript + Socket.IO referee server
├── database/
│   ├── migrations/            # Ordered SQL files that create/update tables
│   ├── seeds/                 # Verified, clearly labelled starter datasets
│   └── templates/             # CSV/JSON import templates for players
├── shared/                    # Shared TypeScript types, constants, and rule schemas
├── godot-game/                # Godot 4 + GDScript 3D cricket project
├── assets-src/                # Blender source files and original artwork
└── *.md                       # Complete project documentation (listed below)
```

---

## Documentation Index

| File | What It Explains |
|---|---|
| [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) | Big-picture design, folder layout, security boundaries, web & Android plan |
| [ROADMAP.md](./ROADMAP.md) | All 15 development phases in exact order |
| [TASKS.md](./TASKS.md) | Checklist of every task across all phases |
| [PROGRESS.md](./PROGRESS.md) | Current status log updated after each step |
| [CHANGELOG.md](./CHANGELOG.md) | History of completed milestones and changes |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | All database tables, relationships, constraints, and indexes |
| [PLAYER_DATABASE.md](./PLAYER_DATABASE.md) | Capped/uncapped rules, data sources, season separation, CSV/JSON import |
| [GAME_RULES.md](./GAME_RULES.md) | Franchise, auction, squad, tournament, and cricket match rules |
| [AI_MANAGER.md](./AI_MANAGER.md) | Intelligent AI bidding, squad building, match tactics, and takeover logic |
| [MULTIPLAYER_ARCHITECTURE.md](./MULTIPLAYER_ARCHITECTURE.md) | Rooms, locking, Socket.IO events, disconnect/reconnect, authority rules |
| [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | Planned REST endpoints and real-time Socket.IO contracts |
| [GODOT_INTEGRATION.md](./GODOT_INTEGRATION.md) | How the website/backend and Godot 4 3D game share data and sync matches |

---

## Prerequisites & Setup (Before Phase 2)

During Phase 1, the following tools were not yet detected in the standard PATH on this machine:
- **Node.js (LTS 20+)** and **npm** (runs the frontend and backend)
- **Git** (version control; on macOS installed via Xcode Command Line Tools or Homebrew)
- **Godot 4** (needed starting Phase 11)
- **Blender** (needed starting Phase 11 for original 3D models)

When ready to install (macOS example — run only what you need):

```bash
# 1. Install Xcode Command Line Tools (includes Git)
xcode-select --install

# 2. Install Homebrew (optional package manager for macOS)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 3. Install Node.js LTS
brew install node@20

# 4. Verify installations
node -v
npm -v
git --version
```

> **Note:** You do **not** need Godot 4 or Blender yet — we only install those when we reach Phase 11.

---

## Important Integrity & Legal Principles

1. **No Fake Stats or Unverified Claims:** Never invent cricket stats, caps, auction prices, or official availability. Unverified items are explicitly marked `unverified`.
2. **Original Artwork:** Do not use copyrighted logos, player photos, or broadcast assets without permission. Placeholder assets are clearly distinguished from official branding.
3. **Server-Authoritative:** Clients never decide official bids, budgets, team ownership, or match scores.
4. **Build Step by Step:** Every phase is implemented, run, tested, and documented before moving to the next.
