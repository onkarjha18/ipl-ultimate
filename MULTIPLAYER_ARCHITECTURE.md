# Multiplayer Architecture

**IPL Ultimate** uses a **server-authoritative real-time architecture** powered by **Node.js + TypeScript + Socket.IO**. Clients (browsers and Godot 4) send *intentions* (requests); the server validates them, updates PostgreSQL, and broadcasts the official state to everyone in the room.

---

## 1. Room Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> lobby : Host creates room
    lobby --> team_selection : Host opens picker
    team_selection --> auction_waiting : Host locks teams & AI assigned
    auction_waiting --> auction_live : Host starts auction
    auction_live --> auction_waiting : Host pauses (optional)
    auction_live --> squad_management : All auction sets finished
    squad_management --> tournament : Playing XIs ready & Host starts
    tournament --> completed : Final completed & Champion crowned
    completed --> [*]
```

---

## 2. Single Source of Truth (Who Controls Each Team?)

Every row in `room_teams` has an explicit `active_controller`:
- `none`: Available during team selection.
- `human`: Controlled **exclusively** by `owner_user_id`.
- `ai`: Controlled **exclusively** by the backend AI engine (either permanently unassigned or temporary disconnect takeover).

**Invariant:** At no point in time can both a human socket and an AI loop submit actions for the same `room_team_id`.

---

## 3. Private Room Security

1. Only authenticated users (valid Supabase JWT) can open a Socket.IO connection or call protected REST endpoints.
2. Joining a private room requires a valid `room_code` (and optional room password if host enables one).
3. Socket.IO places authenticated members into an isolated room channel (`room:<room_id>`).
4. Non-members cannot subscribe to, read, or emit events into another room.
5. Host-only events (`lock_teams`, `start_auction`, `pause_auction`, `set_order`, `kick_participant`, `start_tournament`) verify `socket.data.userId === room.host_user_id` on the server.

---

## 4. Team Selection Synchronization

- Clicking a franchise sends `team:select { roomId, teamId }`.
- Server runs an **atomic SQL transaction**:
  1. Checks `rooms.teams_locked === false`.
  2. Checks target team is `available`.
  3. Releases the user's previous selection (if any) back to `available`.
  4. Marks target team `human` with `owner_user_id = userId`.
- Database `UNIQUE(room_id, team_id)` and `UNIQUE(room_id, owner_user_id)` make race conditions (two friends clicking CSK at the exact same millisecond) impossible — one succeeds, the other gets a clean `TEAM_ALREADY_TAKEN` message.
- Host locks selection -> server fills every remaining `available` franchise with an `ai` manager inside the same transaction. Total teams = **always 10**.

---

## 5. Reconnection & State Sync Protocol

1. When a player's WebSocket drops, Socket.IO fires `disconnect`.
2. Server checks if the player is still missing (ignores quick page-refresh reconnects via a short grace window).
3. Starts the configurable `reconnect_timeout_seconds` countdown and broadcasts `participant:disconnected` with deadline timestamp.
4. If they return **before** timeout: client re-authenticates, joins `room:<room_id>`, and receives a full `room:snapshot` (teams, budgets, active auction lot, countdown, squads, scoreboard).
5. If timeout expires: server atomically switches `active_controller = 'ai'` and marks `is_temporary_takeover = true`.
6. When they return **after** AI takeover: server shows them the summary of AI actions taken while away and lets them click **Reclaim Control** to flip `active_controller` back to `'human'` safely.

---

## 6. Concurrency Protection in Live Auctions

- Auction timer ticks live on the **server** (clients only render the countdown based on `bid_deadline_at` synced with server clock offset).
- Bids are processed inside a serialized room lock + PostgreSQL transaction so two simultaneous clicks never overwrite each other or overspend a team's purse.
- Every rejected bid returns a clear human-readable reason (e.g., `"Overseas limit reached (8/8)"`, `"Insufficient reserve for remaining squad slots"`).
