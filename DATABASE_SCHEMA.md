# Database Schema (PostgreSQL / Supabase)

This document defines the relational database design for **IPL Ultimate**. Actual runnable SQL migration files will be placed in `database/migrations/` starting in **Phase 5**.

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ ROOM_PARTICIPANTS : joins
    ROOMS ||--o{ ROOM_PARTICIPANTS : has
    ROOMS ||--o{ ROOM_TEAMS : contains_10
    TEAMS ||--o{ ROOM_TEAMS : template_for
    AI_STRATEGIES ||--o{ AI_MANAGERS : guides
    ROOM_TEAMS ||--o| AI_MANAGERS : controlled_by
    AUCTION_SEASONS ||--o{ SEASON_PLAYERS : scopes
    PLAYERS ||--o{ SEASON_PLAYERS : appears_in
    PLAYERS ||--o{ PLAYER_STATISTICS : records
    ROOMS ||--o{ AUCTIONS : runs
    AUCTIONS ||--o{ AUCTION_LOTS : presents
    AUCTION_LOTS ||--o{ BIDS : receives
    ROOM_TEAMS ||--o{ SQUAD_PLAYERS : owns
    ROOM_TEAMS ||--o{ TEAM_BUDGETS : tracks
    ROOMS ||--o{ TOURNAMENT_FIXTURES : schedules
    TOURNAMENT_FIXTURES ||--o| MATCHES : plays
    MATCHES ||--o{ INNINGS : has
    INNINGS ||--o{ DELIVERIES : records
    MATCHES ||--o{ SCORECARDS : summarizes
    ROOMS ||--o{ POINTS_TABLES : ranks
    ROOMS ||--o{ PLAYER_AWARDS : awards
```

---

## 2. Core Tables

### A. Users & Authentication
- **`users`** (linked to Supabase `auth.users`)
  - `id` `UUID PK`
  - `username` `TEXT UNIQUE NOT NULL`
  - `display_name` `TEXT NOT NULL`
  - `avatar_url` `TEXT`
  - `role` `TEXT NOT NULL DEFAULT 'player'` (`player` | `admin`)
  - `created_at` `TIMESTAMPTZ NOT NULL DEFAULT now()`

### B. Master Franchises (Always 10)
- **`teams`** (reference catalog of the 10 franchises)
  - `id` `UUID PK`
  - `code` `TEXT UNIQUE NOT NULL` (`CSK`, `MI`, `RCB`, `KKR`, `SRH`, `RR`, `DC`, `PBKS`, `GT`, `LSG`)
  - `name` `TEXT NOT NULL`
  - `primary_color` `TEXT NOT NULL`
  - `secondary_color` `TEXT NOT NULL`
  - `home_city` `TEXT NOT NULL`
  - `identity_tagline` `TEXT`
  - `logo_url` `TEXT`
  - `is_official_asset` `BOOLEAN NOT NULL DEFAULT false` *(false for original placeholder art)*

### C. Multiplayer Rooms & Ownership
- **`rooms`**
  - `id` `UUID PK`
  - `room_code` `TEXT UNIQUE NOT NULL` (e.g., `IPL2027`)
  - `host_user_id` `UUID NOT NULL REFERENCES users(id)`
  - `season_id` `UUID NOT NULL REFERENCES auction_seasons(id)`
  - `status` `TEXT NOT NULL` (`lobby` | `team_selection` | `auction_waiting` | `auction_live` | `squad_management` | `tournament` | `completed`)
  - `is_private` `BOOLEAN NOT NULL DEFAULT true`
  - `password_hash` `TEXT` *(optional extra protection)*
  - `rules_json` `JSONB NOT NULL` *(configurable purse, squad limits, overseas limit, reconnect timeout, increments, retention/RTM)*
  - `teams_locked` `BOOLEAN NOT NULL DEFAULT false`
  - `created_at`, `updated_at` `TIMESTAMPTZ`
  - **Index:** `idx_rooms_code` on `room_code`

- **`room_participants`**
  - `id` `UUID PK`
  - `room_id` `UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `user_id` `UUID NOT NULL REFERENCES users(id)`
  - `is_ready` `BOOLEAN NOT NULL DEFAULT false`
  - `connection_status` `TEXT NOT NULL DEFAULT 'connected'` (`connected` | `disconnected` | `ai_takeover`)
  - `last_seen_at` `TIMESTAMPTZ NOT NULL DEFAULT now()`
  - `reconnect_deadline_at` `TIMESTAMPTZ`
  - **Constraint:** `UNIQUE(room_id, user_id)`

- **`room_teams`** *(Guarantees exactly 10 franchises per room and NO duplicate ownership!)*
  - `id` `UUID PK`
  - `room_id` `UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `team_id` `UUID NOT NULL REFERENCES teams(id)`
  - `owner_user_id` `UUID REFERENCES users(id)` *(NULL when AI-assigned)*
  - `ownership_type` `TEXT NOT NULL` (`available` | `human` | `ai`)
  - `active_controller` `TEXT NOT NULL` (`none` | `human` | `ai`) *(single-authority lock to prevent simultaneous human+AI control)*
  - `is_locked` `BOOLEAN NOT NULL DEFAULT false`
  - **Constraints:**
    - `UNIQUE(room_id, team_id)`
    - `UNIQUE(room_id, owner_user_id)` *(one team per human per room, ignoring NULLs)*

### D. AI Managers & Strategies
- **`ai_strategies`**
  - `id` `UUID PK`
  - `code` `TEXT UNIQUE NOT NULL` (`aggressive`, `budget_conscious`, `balanced`, `bowling_focused`, `batting_focused`)
  - `name` `TEXT NOT NULL`
  - `description` `TEXT`
  - `weights_json` `JSONB NOT NULL` *(risk factor, max bid multiplier, role priorities, budget reserve ratio)*

- **`ai_managers`**
  - `id` `UUID PK`
  - `room_team_id` `UUID UNIQUE NOT NULL REFERENCES room_teams(id) ON DELETE CASCADE`
  - `strategy_id` `UUID NOT NULL REFERENCES ai_strategies(id)`
  - `name` `TEXT NOT NULL`
  - `is_temporary_takeover` `BOOLEAN NOT NULL DEFAULT false`
  - `memory_json` `JSONB NOT NULL DEFAULT '{}'::jsonb`

### E. Players, Seasons & Statistics (Capped & Uncapped)
- **`auction_seasons`**
  - `id` `UUID PK`
  - `year_label` `TEXT UNIQUE NOT NULL` (`2025`, `2026`, `2027`, custom)
  - `name` `TEXT NOT NULL`
  - `is_official_rules` `BOOLEAN NOT NULL DEFAULT false`
  - `rules_json` `JSONB NOT NULL`
  - `created_at` `TIMESTAMPTZ`

- **`players`** *(Global real cricketer identity — never mix season prices here!)*
  - `id` `UUID PK`
  - `external_ref` `TEXT UNIQUE` *(stable import key for deduplication)*
  - `full_name` `TEXT NOT NULL`
  - `country` `TEXT NOT NULL`
  - `nationality` `TEXT NOT NULL`
  - `is_indian` `BOOLEAN NOT NULL`
  - `primary_role` `TEXT NOT NULL` (`batter` | `bowler` | `all_rounder` | `wicketkeeper`)
  - `bowling_subtype` `TEXT` (`fast` | `medium` | `spin` | `none`)
  - `batting_style` `TEXT`
  - `bowling_style` `TEXT`
  - `date_of_birth` `DATE` *(NULL when unverified)*
  - `domestic_teams` `TEXT[]`
  - `previous_ipl_teams` `TEXT[]`
  - `photo_url` `TEXT` *(only when licensed)*
  - `is_licensed_photo` `BOOLEAN NOT NULL DEFAULT false`
  - `verification_status` `TEXT NOT NULL DEFAULT 'unverified'` (`verified` | `unverified` | `sample`)
  - `data_source` `TEXT NOT NULL`
  - `last_verified_at` `DATE`
  - **Indexes:** `idx_players_country`, `idx_players_role`, `idx_players_is_indian`, `idx_players_name`

- **`season_players`** *(Season-specific eligibility, caps, base price & auction set)*
  - `id` `UUID PK`
  - `season_id` `UUID NOT NULL REFERENCES auction_seasons(id) ON DELETE CASCADE`
  - `player_id` `UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE`
  - `pool_type` `TEXT NOT NULL` (`official_registered` | `custom_expanded` | `sample_pool`)
  - `cap_status` `TEXT NOT NULL` (`indian_capped` | `indian_uncapped` | `overseas_capped` | `overseas_uncapped`)
  - `intl_matches_test` `INT` *(NULL when unverified)*
  - `intl_matches_odi` `INT` *(NULL when unverified)*
  - `intl_matches_t20i` `INT` *(NULL when unverified)*
  - `auction_set` `TEXT NOT NULL` *(one of the 12 categories)*
  - `base_price_lakhs` `INT` *(NULL if unverified/custom unassigned)*
  - `availability_status` `TEXT NOT NULL DEFAULT 'unverified'` (`available` | `retained` | `injured` | `unavailable` | `unverified`)
  - `retained_by_team_code` `TEXT`
  - `overall_rating` `INT` *(game rating 1-100)*
  - `batting_rating` `INT`
  - `bowling_rating` `INT`
  - `fielding_rating` `INT`
  - `verification_status` `TEXT NOT NULL DEFAULT 'unverified'`
  - `data_source` `TEXT NOT NULL`
  - `last_verified_at` `DATE`
  - **Constraint:** `UNIQUE(season_id, player_id)`

- **`player_statistics`** *(Historical, never overwritten by new season imports)*
  - `id` `UUID PK`
  - `player_id` `UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE`
  - `season_id` `UUID REFERENCES auction_seasons(id)` *(NULL for career aggregate)*
  - `competition` `TEXT NOT NULL` (`IPL` | `T20I` | `ODI` | `TEST` | `SMAT` | `RANJI` | `VHT` | `DULEEP` | `OTHER`)
  - `matches`, `innings`, `runs`, `balls_faced`, `fours`, `sixes`, `highest_score`, `fifties`, `hundreds` `INT` *(nullable — never fabricate!)*
  - `wickets`, `balls_bowled`, `runs_conceded`, `catches`, `stumpings`, `run_outs` `INT`
  - `data_source` `TEXT NOT NULL`
  - `last_verified_at` `DATE`
  - **Constraint:** `UNIQUE(player_id, season_id, competition)`

### F. Live Auction, Bids, Budgets & Squads
- **`auctions`**
  - `id` `UUID PK`
  - `room_id` `UUID UNIQUE NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `season_id` `UUID NOT NULL REFERENCES auction_seasons(id)`
  - `status` `TEXT NOT NULL` (`waiting` | `live` | `paused` | `accelerated` | `unsold_round` | `completed`)
  - `set_order_json` `JSONB NOT NULL`
  - `current_lot_id` `UUID`
  - `started_at`, `ended_at` `TIMESTAMPTZ`

- **`auction_lots`** *(Each player slot in a room's auction)*
  - `id` `UUID PK`
  - `auction_id` `UUID NOT NULL REFERENCES auctions(id) ON DELETE CASCADE`
  - `season_player_id` `UUID NOT NULL REFERENCES season_players(id)`
  - `auction_set` `TEXT NOT NULL`
  - `lot_order` `INT NOT NULL`
  - `round_number` `INT NOT NULL DEFAULT 1`
  - `status` `TEXT NOT NULL` (`queued` | `active` | `sold` | `unsold` | `skipped`)
  - `current_bid_lakhs` `INT`
  - `highest_room_team_id` `UUID REFERENCES room_teams(id)`
  - `sold_price_lakhs` `INT`
  - `bid_deadline_at` `TIMESTAMPTZ`
  - **Constraint:** `UNIQUE(auction_id, season_player_id, round_number)`

- **`bids`** *(Immutable audit log of every accepted bid)*
  - `id` `UUID PK`
  - `auction_lot_id` `UUID NOT NULL REFERENCES auction_lots(id) ON DELETE CASCADE`
  - `room_team_id` `UUID NOT NULL REFERENCES room_teams(id)`
  - `bidder_user_id` `UUID REFERENCES users(id)` *(NULL if AI bid)*
  - `source` `TEXT NOT NULL` (`human` | `ai` | `rtm`)
  - `amount_lakhs` `INT NOT NULL`
  - `created_at` `TIMESTAMPTZ NOT NULL DEFAULT now()`
  - **Index:** `idx_bids_lot_amount` on `(auction_lot_id, amount_lakhs DESC)`

- **`team_budgets`**
  - `room_team_id` `UUID PK REFERENCES room_teams(id) ON DELETE CASCADE`
  - `starting_purse_lakhs` `INT NOT NULL`
  - `spent_lakhs` `INT NOT NULL DEFAULT 0`
  - `remaining_lakhs` `INT NOT NULL`
  - `CHECK (remaining_lakhs >= 0 AND spent_lakhs + remaining_lakhs = starting_purse_lakhs)`

- **`squad_players`** *(Prevents duplicate purchases of the same player in one room!)*
  - `id` `UUID PK`
  - `room_id` `UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `room_team_id` `UUID NOT NULL REFERENCES room_teams(id) ON DELETE CASCADE`
  - `season_player_id` `UUID NOT NULL REFERENCES season_players(id)`
  - `acquired_via` `TEXT NOT NULL` (`auction` | `retention` | `rtm`)
  - `purchase_price_lakhs` `INT NOT NULL`
  - `in_playing_xi` `BOOLEAN NOT NULL DEFAULT false`
  - `is_substitute` `BOOLEAN NOT NULL DEFAULT false`
  - `is_captain` `BOOLEAN NOT NULL DEFAULT false`
  - `is_wicketkeeper` `BOOLEAN NOT NULL DEFAULT false`
  - `batting_order` `INT`
  - `bowling_phase` `TEXT`
  - **Constraint:** `UNIQUE(room_id, season_player_id)`

### G. Tournament, Matches, Innings, Deliveries & Awards
- **`tournament_fixtures`**
  - `id` `UUID PK`
  - `room_id` `UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `stage` `TEXT NOT NULL` (`league` | `qualifier_1` | `eliminator` | `qualifier_2` | `final`)
  - `match_number` `INT NOT NULL`
  - `home_room_team_id` `UUID REFERENCES room_teams(id)`
  - `away_room_team_id` `UUID REFERENCES room_teams(id)`
  - `venue` `TEXT`
  - `scheduled_at` `TIMESTAMPTZ`
  - `status` `TEXT NOT NULL DEFAULT 'scheduled'`

- **`matches`**
  - `id` `UUID PK`
  - `fixture_id` `UUID UNIQUE NOT NULL REFERENCES tournament_fixtures(id) ON DELETE CASCADE`
  - `mode` `TEXT NOT NULL` (`auto_sim` | `manual_3d` | `multiplayer_3d` | `practice`)
  - `overs_per_innings` `INT NOT NULL`
  - `toss_winner_team_id` `UUID REFERENCES room_teams(id)`
  - `toss_decision` `TEXT` (`bat` | `bowl`)
  - `winner_team_id` `UUID REFERENCES room_teams(id)`
  - `result_summary` `TEXT`
  - `status` `TEXT NOT NULL` (`pending` | `live` | `completed` | `no_result`)

- **`innings`**
  - `id` `UUID PK`
  - `match_id` `UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE`
  - `innings_number` `INT NOT NULL CHECK (innings_number IN (1, 2, 3, 4))`
  - `batting_team_id` `UUID NOT NULL REFERENCES room_teams(id)`
  - `bowling_team_id` `UUID NOT NULL REFERENCES room_teams(id)`
  - `total_runs` `INT NOT NULL DEFAULT 0`
  - `wickets` `INT NOT NULL DEFAULT 0`
  - `legal_balls` `INT NOT NULL DEFAULT 0`
  - `extras_json` `JSONB NOT NULL DEFAULT '{}'::jsonb`
  - `is_completed` `BOOLEAN NOT NULL DEFAULT false`
  - **Constraint:** `UNIQUE(match_id, innings_number)`

- **`deliveries`** *(Complete ball-by-ball record)*
  - `id` `UUID PK`
  - `innings_id` `UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE`
  - `sequence_no` `INT NOT NULL`
  - `over_number` `INT NOT NULL`
  - `ball_in_over` `INT NOT NULL`
  - `is_legal` `BOOLEAN NOT NULL`
  - `striker_id`, `non_striker_id`, `bowler_id` `UUID NOT NULL REFERENCES season_players(id)`
  - `runs_batter` `INT NOT NULL DEFAULT 0`
  - `runs_extras` `INT NOT NULL DEFAULT 0`
  - `extra_type` `TEXT` (`wide` | `no_ball` | `bye` | `leg_bye`)
  - `is_wicket` `BOOLEAN NOT NULL DEFAULT false`
  - `wicket_type` `TEXT` (`bowled` | `caught` | `lbw` | `run_out` | `stumped` | `hit_wicket`)
  - `dismissed_player_id` `UUID REFERENCES season_players(id)`
  - `fielder_id` `UUID REFERENCES season_players(id)`
  - `commentary` `TEXT`
  - **Constraint:** `UNIQUE(innings_id, sequence_no)`

- **`scorecards`**
  - `id` `UUID PK`
  - `match_id` `UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE`
  - `innings_id` `UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE`
  - `season_player_id` `UUID NOT NULL REFERENCES season_players(id)`
  - `batting_json`, `bowling_json`, `fielding_json` `JSONB`
  - **Constraint:** `UNIQUE(innings_id, season_player_id)`

- **`points_tables`**
  - `id` `UUID PK`
  - `room_id` `UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `room_team_id` `UUID NOT NULL REFERENCES room_teams(id) ON DELETE CASCADE`
  - `played`, `won`, `lost`, `tied`, `no_result`, `points` `INT NOT NULL DEFAULT 0`
  - `runs_scored`, `balls_faced`, `runs_conceded`, `balls_bowled` `INT NOT NULL DEFAULT 0`
  - `net_run_rate` `NUMERIC(8,4) NOT NULL DEFAULT 0`
  - **Constraint:** `UNIQUE(room_id, room_team_id)`

- **`player_awards`**
  - `id` `UUID PK`
  - `room_id` `UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE`
  - `award_type` `TEXT NOT NULL` (`orange_cap` | `purple_cap` | `mvp` | `emerging_player` | `final_potm`)
  - `season_player_id` `UUID NOT NULL REFERENCES season_players(id)`
  - `metric_value` `NUMERIC`
  - `notes` `TEXT`

---

## 3. Row-Level Security (RLS) Strategy

- Public read allowed on non-sensitive reference tables (`teams`, `ai_strategies`, verified `players`, `season_players`, `player_statistics`).
- Private room tables (`rooms`, `room_participants`, `room_teams`, `bids`, `squad_players`, `matches`) restrict reads to authenticated members of that room.
- **All mutations** (bids, purchases, team ownership, locks, match scoring) go strictly through the backend server using `SUPABASE_SERVICE_ROLE_KEY`.
