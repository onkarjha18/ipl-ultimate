# API Documentation (REST + Socket.IO Contracts)

This document defines the planned contracts between the **React Web App**, **Godot 4 3D Game**, and the **Node.js + Socket.IO Backend**. Endpoints are implemented gradually across Phases 3–13.

All protected routes require:
```http
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

---

## 1. Planned REST API Endpoints

### Health & Metadata (Phase 3)
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & DB health check |
| `GET` | `/api/teams` | Public | List all 10 master franchises |

### Rooms & Lobby (Phase 3–4)
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/rooms` | User | Create private room (generates unique `room_code`) |
| `POST` | `/api/rooms/join` | User | Join room using `room_code` (and optional password) |
| `GET` | `/api/rooms/:roomId` | Member | Get full room snapshot (participants, 10 teams, state) |
| `PATCH` | `/api/rooms/:roomId/rules` | Host | Update configurable rules before auction start |
| `POST` | `/api/rooms/:roomId/lock-teams` | Host | Lock team ownership & auto-assign remaining AI teams |

### Seasons & Players (Phase 5)
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/seasons` | User | List available seasons (2025, 2026, 2027, custom) |
| `POST` | `/api/seasons` | Admin | Create new season record |
| `GET` | `/api/seasons/:seasonId/players` | User | Search & filter players (supports all 17 filters + pagination) |
| `GET` | `/api/players/:playerId` | User | Full player profile + historical stats + provenance |
| `POST` | `/api/admin/players/import` | Admin | Bulk CSV/JSON upload with preview & duplicate detection |
| `PATCH` | `/api/admin/players/:playerId` | Admin | Edit player details/verification |
| `DELETE` | `/api/admin/players/:playerId` | Admin | Delete unreferenced/draft player record |

### Auctions, Squads & Tournaments (Phase 6–10)
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/rooms/:roomId/auction` | Member | Current auction state, active lot, sets, history |
| `GET` | `/api/rooms/:roomId/teams/:roomTeamId/squad` | Member | Complete squad, ratings, purse, caps breakdown |
| `PUT` | `/api/rooms/:roomId/teams/:roomTeamId/playing-xi` | Owner/Host | Save Playing XI, subs, captain, WK, batting/bowling plan |
| `POST` | `/api/rooms/:roomId/tournament/generate` | Host | Generate 10-team league fixtures |
| `GET` | `/api/rooms/:roomId/tournament/standings` | Member | Points table, NRR, Orange/Purple Caps, MVP, Playoffs |
| `POST` | `/api/matches/:matchId/simulate` | Member | Run server-side ball-by-ball simulation |
| `GET` | `/api/matches/:matchId/scorecard` | Member | Full ball-by-ball scorecard & deliveries |

### Godot 4 3D Match Bridge (Phase 11–13)
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/matches/:matchId/godot-bundle` | Member | Download match config (teams, colors, Playing XIs, ratings, venue, overs) |
| `POST` | `/api/matches/:matchId/session-token` | Member | Short-lived scoped token for Godot 4 WebSocket connection |

---

## 2. Planned Socket.IO Real-Time Events

### Client -> Server
| Event | Payload | Purpose |
|---|---|---|
| `room:join` | `{ roomId }` | Subscribe to authorized room updates |
| `team:select` | `{ roomId, teamId }` | Pick or change franchise before lock |
| `participant:ready` | `{ roomId, isReady }` | Toggle ready status |
| `host:lock_teams` | `{ roomId }` | Lock ownership & assign AI to remaining franchises |
| `host:start_auction` | `{ roomId, setOrder? }` | Begin live auction |
| `host:pause_auction` | `{ roomId }` | Pause/resume auction |
| `auction:bid` | `{ roomId, lotId, amountLakhs }` | Submit a live bid |
| `room:reclaim_control` | `{ roomId }` | Reclaim franchise after temporary AI takeover |
| `match:join` | `{ matchId }` | Join shared 3D match room |
| `match:input` | `{ matchId, sequence, action }` | Send batting/bowling/fielding input |

### Server -> Client
| Event | Payload | Purpose |
|---|---|---|
| `room:snapshot` | Full room state | Sent on join/reconnect to synchronize completely |
| `team:updated` | `{ teams[10] }` | Broadcast after any pick, lock, or AI assignment |
| `participant:disconnected` | `{ userId, reconnectDeadlineAt }` | Shows reconnect timer to lobby/auction |
| `participant:ai_takeover` | `{ roomTeamId, reason }` | Alerts room that AI temporarily controls franchise |
| `auction:lot_started` | `{ lot, player, bidDeadlineAt }` | Introduces next player on stage |
| `auction:bid_accepted` | `{ lotId, amountLakhs, teamId, source, bidDeadlineAt }` | Live bid update |
| `auction:bid_rejected` | `{ lotId, reason }` | Sent only to requester with exact validation error |
| `auction:lot_sold` | `{ lotId, teamId, priceLakhs, updatedPurse }` | Sold confirmation |
| `auction:lot_unsold` | `{ lotId }` | Moves player to unsold pool |
| `match:state` | Authoritative match state | Broadcast ball outcome, score, overs, target |

---

## 3. Standard Error Response Format

```json
{
  "error": {
    "code": "OVERSEAS_LIMIT_REACHED",
    "message": "Your franchise already has 8/8 overseas players."
  }
}
```
