# Development Roadmap

We build **IPL Ultimate** in **15 strict phases**. We do **not** skip phases or dump everything into one giant code drop. Every phase follows the same 10-step student workflow:

1. Explain what we are building
2. Explain why it is needed
3. Show files to be created/changed
4. Explain terminal commands
5. Implement the feature
6. Run the application
7. Test the feature
8. Fix any errors
9. Update documentation
10. Mark completed tasks in `TASKS.md` and `PROGRESS.md`

---

## Phase Overview

| Phase | Name | Main Goal | Status |
|---|---|---|---|
| **Phase 1** | Project Architecture, Setup & Documentation | Folder structure, env templates, all 13 docs, tool check | Complete |
| **Phase 2** | Website Homepage, Login & Dashboard | React + Vite + Tailwind app, Welcome, Auth UI, Dashboard, Settings | Complete & Built |
| **Phase 3** | Private Rooms & Multiplayer Lobby | Node.js + Socket.IO server, room creation/joining, lobby sync, host controls | Complete & Tested |
| **Phase 4** | 10-Team Selection & AI Assignment | Interactive 10-franchise picker, lock ownership, AI assignment, tests | Complete & Tested |
| **Phase 5** | Real Player Database & Player Profiles | SQL schema, season isolation, 195 real capped/uncapped pool, filters, CSV/JSON import, profile modal | Complete & Tested |
| **Phase 6** | Live Auction & Bidding | Server-authoritative auctioneer room, increments, countdown, unsold re-rounds, validation | Complete & Tested |
| **Phase 7** | Intelligent AI Auction Managers | 5 strategies, 9-step evaluation, overseas/budget planning, disconnect takeover | Complete & Tested |
| **Phase 8** | Squad Management & Playing XI | Strength analyzer, Playing XI validator, AI auto-XI | Complete & Tested |
| **Phase 9** | Tournament Fixtures & Points Table | League generator, fixtures, NRR, Orange/Purple Caps, MVP, Playoffs & Final | Complete & Tested |
| **Phase 10** | Cricket Simulation Engine | Ball-by-ball engine (extras/wickets/free hit), tactical AI, scorecards | Complete & Tested |
| **Phase 11** | Godot 4 3D Cricket Prototype | Godot 4.3 project, stadium scene, 1-over prototype, backend JSON loader | Source Complete *(run in Godot 4)* |
| **Phase 12** | Batting, Bowling & Fielding Gameplay | Shot/timing, fast/spin/swing/seam physics, camera switcher, scaling to T20 | Core Scripts Complete *(extend in Godot 4)* |
| **Phase 13** | Multiplayer 3D Cricket Matches | `WebSocketPeer` client ready for server-authoritative sync | Scaffold Complete *(needs Godot 4 runtime)* |
| **Phase 14** | Integration, Optimisation & Android Support | Web-to-Godot launcher, Blender pipeline, Android APK/AAB guide | Bridge & Docs Complete |
| **Phase 15** | Final Testing & Deployment | 8/8 test suites (20/20 tests), HTTP smoke test, clean builds, GitHub release | Verified Locally *(Cloud deploy pending)* |

---

## Milestone Checkpoints

- **Checkpoint A (After Phase 4):** You and your friends can log in, create a private room, pick from the 10 franchises, lock selections, and see AI fill the remaining slots.
- **Checkpoint B (After Phase 7):** A complete, real-feeling IPL-style live auction with hundreds/thousands of verified capped and uncapped players and smart competing AI managers.
- **Checkpoint C (After Phase 10):** A playable full-season franchise manager — auction -> squad -> Playing XI -> league -> playoffs -> champion — powered by an accurate ball-by-ball cricket engine.
- **Checkpoint D (After Phase 13):** You can step inside the Godot 4 3D stadium and play single-player or multiplayer matches using the exact squads you auctioned.
- **Checkpoint E (After Phase 15):** Tested, secured, documented, deployed, and ready for web + Android play.
