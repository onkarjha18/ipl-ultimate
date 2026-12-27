-- IPL Ultimate - Migration 001: Core Relational Schema (PostgreSQL / Supabase)
-- Matches DATABASE_SCHEMA.md strictly.
-- Safe to run on a fresh Supabase/PostgreSQL database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (linked to Supabase auth.users when deployed)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Master 10 IPL Franchises
CREATE TABLE IF NOT EXISTS teams (
  id INT PRIMARY KEY CHECK (id BETWEEN 1 AND 10),
  code TEXT UNIQUE NOT NULL CHECK (code IN ('CSK','MI','RCB','KKR','SRH','RR','DC','PBKS','GT','LSG')),
  name TEXT NOT NULL,
  primary_color TEXT NOT NULL,
  secondary_color TEXT NOT NULL,
  home_city TEXT NOT NULL,
  identity_tagline TEXT,
  logo_url TEXT,
  is_official_asset BOOLEAN NOT NULL DEFAULT false
);

-- 3. Auction Seasons (isolated per year/custom season)
CREATE TABLE IF NOT EXISTS auction_seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year_label TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  is_official_rules BOOLEAN NOT NULL DEFAULT false,
  rules_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. AI Strategies
CREATE TABLE IF NOT EXISTS ai_strategies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL CHECK (code IN ('aggressive','budget_conscious','balanced','bowling_focused','batting_focused')),
  name TEXT NOT NULL,
  description TEXT,
  weights_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 5. Rooms
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  host_user_id UUID NOT NULL REFERENCES users(id),
  season_id UUID NOT NULL REFERENCES auction_seasons(id),
  status TEXT NOT NULL DEFAULT 'lobby' CHECK (
    status IN ('lobby','team_selection','auction_waiting','auction_live','squad_management','tournament','completed')
  ),
  is_private BOOLEAN NOT NULL DEFAULT true,
  password_salt TEXT,
  password_hash TEXT,
  rules_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  teams_locked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_rooms_code ON rooms(room_code);

-- 6. Room Participants
CREATE TABLE IF NOT EXISTS room_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  is_ready BOOLEAN NOT NULL DEFAULT false,
  connection_status TEXT NOT NULL DEFAULT 'connected' CHECK (connection_status IN ('connected','disconnected','ai_takeover')),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reconnect_deadline_at TIMESTAMPTZ,
  UNIQUE (room_id, user_id)
);

-- 7. Room Teams (Always 10 per room, zero duplicate human ownership)
CREATE TABLE IF NOT EXISTS room_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  team_id INT NOT NULL REFERENCES teams(id),
  owner_user_id UUID REFERENCES users(id),
  ownership_type TEXT NOT NULL DEFAULT 'available' CHECK (ownership_type IN ('available','human','ai')),
  active_controller TEXT NOT NULL DEFAULT 'none' CHECK (active_controller IN ('none','human','ai')),
  is_locked BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (room_id, team_id),
  UNIQUE (room_id, owner_user_id)
);

-- 8. AI Managers
CREATE TABLE IF NOT EXISTS ai_managers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_team_id UUID UNIQUE NOT NULL REFERENCES room_teams(id) ON DELETE CASCADE,
  strategy_id UUID NOT NULL REFERENCES ai_strategies(id),
  name TEXT NOT NULL,
  is_temporary_takeover BOOLEAN NOT NULL DEFAULT false,
  memory_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 9. Global Real Cricketers (never stores season-specific prices)
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_ref TEXT UNIQUE,
  full_name TEXT NOT NULL,
  country TEXT NOT NULL,
  nationality TEXT NOT NULL,
  is_indian BOOLEAN NOT NULL,
  primary_role TEXT NOT NULL CHECK (primary_role IN ('batter','bowler','all_rounder','wicketkeeper')),
  bowling_subtype TEXT CHECK (bowling_subtype IN ('fast','medium','spin','none')),
  batting_style TEXT,
  bowling_style TEXT,
  date_of_birth DATE,
  domestic_teams TEXT[] NOT NULL DEFAULT '{}',
  previous_ipl_teams TEXT[] NOT NULL DEFAULT '{}',
  photo_url TEXT,
  is_licensed_photo BOOLEAN NOT NULL DEFAULT false,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified','unverified','sample')),
  data_source TEXT NOT NULL,
  last_verified_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_players_country ON players(country);
CREATE INDEX IF NOT EXISTS idx_players_role ON players(primary_role);
CREATE INDEX IF NOT EXISTS idx_players_is_indian ON players(is_indian);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(lower(full_name));

-- 10. Season-Specific Player Pool (caps, availability, base price, auction set)
CREATE TABLE IF NOT EXISTS season_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id UUID NOT NULL REFERENCES auction_seasons(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  pool_type TEXT NOT NULL CHECK (pool_type IN ('official_registered','custom_expanded','sample_pool')),
  cap_status TEXT NOT NULL CHECK (cap_status IN ('indian_capped','indian_uncapped','overseas_capped','overseas_uncapped')),
  intl_matches_test INT,
  intl_matches_odi INT,
  intl_matches_t20i INT,
  auction_set TEXT NOT NULL CHECK (
    auction_set IN (
      'marquee','capped_batters','capped_bowlers','capped_all_rounders','capped_wicketkeepers',
      'uncapped_indian_batters','uncapped_indian_bowlers','uncapped_indian_all_rounders',
      'uncapped_indian_wicketkeepers','overseas_emerging','accelerated','unsold'
    )
  ),
  base_price_lakhs INT CHECK (base_price_lakhs IS NULL OR base_price_lakhs > 0),
  availability_status TEXT NOT NULL DEFAULT 'unverified' CHECK (
    availability_status IN ('available','retained','injured','unavailable','unverified')
  ),
  retained_by_team_code TEXT,
  overall_rating INT CHECK (overall_rating IS NULL OR (overall_rating BETWEEN 1 AND 100)),
  batting_rating INT CHECK (batting_rating IS NULL OR (batting_rating BETWEEN 1 AND 100)),
  bowling_rating INT CHECK (bowling_rating IS NULL OR (bowling_rating BETWEEN 1 AND 100)),
  fielding_rating INT CHECK (fielding_rating IS NULL OR (fielding_rating BETWEEN 1 AND 100)),
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified','unverified','sample')),
  data_source TEXT NOT NULL,
  last_verified_at DATE,
  UNIQUE (season_id, player_id)
);
CREATE INDEX IF NOT EXISTS idx_season_players_filter
  ON season_players(season_id, cap_status, auction_set, availability_status);

-- 11. Historical Player Statistics (never overwritten by new season imports)
CREATE TABLE IF NOT EXISTS player_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  season_id UUID REFERENCES auction_seasons(id),
  competition TEXT NOT NULL CHECK (competition IN ('IPL','T20I','ODI','TEST','SMAT','RANJI','VHT','DULEEP','OTHER')),
  matches INT,
  innings INT,
  runs INT,
  balls_faced INT,
  fours INT,
  sixes INT,
  highest_score INT,
  fifties INT,
  hundreds INT,
  wickets INT,
  balls_bowled INT,
  runs_conceded INT,
  catches INT,
  stumpings INT,
  run_outs INT,
  data_source TEXT NOT NULL,
  last_verified_at DATE,
  UNIQUE (player_id, season_id, competition)
);

-- 12. Auctions, Lots, Bids, Budgets & Squads
CREATE TABLE IF NOT EXISTS auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID UNIQUE NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES auction_seasons(id),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','live','paused','accelerated','unsold_round','completed')),
  set_order_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  current_lot_id UUID,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS auction_lots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  season_player_id UUID NOT NULL REFERENCES season_players(id),
  auction_set TEXT NOT NULL,
  lot_order INT NOT NULL,
  round_number INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','active','sold','unsold','skipped')),
  current_bid_lakhs INT,
  highest_room_team_id UUID REFERENCES room_teams(id),
  sold_price_lakhs INT,
  bid_deadline_at TIMESTAMPTZ,
  UNIQUE (auction_id, season_player_id, round_number)
);

CREATE TABLE IF NOT EXISTS bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_lot_id UUID NOT NULL REFERENCES auction_lots(id) ON DELETE CASCADE,
  room_team_id UUID NOT NULL REFERENCES room_teams(id),
  bidder_user_id UUID REFERENCES users(id),
  source TEXT NOT NULL CHECK (source IN ('human','ai','rtm')),
  amount_lakhs INT NOT NULL CHECK (amount_lakhs > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_bids_lot_amount ON bids(auction_lot_id, amount_lakhs DESC);

CREATE TABLE IF NOT EXISTS team_budgets (
  room_team_id UUID PRIMARY KEY REFERENCES room_teams(id) ON DELETE CASCADE,
  starting_purse_lakhs INT NOT NULL CHECK (starting_purse_lakhs > 0),
  spent_lakhs INT NOT NULL DEFAULT 0 CHECK (spent_lakhs >= 0),
  remaining_lakhs INT NOT NULL CHECK (remaining_lakhs >= 0),
  CHECK (spent_lakhs + remaining_lakhs = starting_purse_lakhs)
);

CREATE TABLE IF NOT EXISTS squad_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  room_team_id UUID NOT NULL REFERENCES room_teams(id) ON DELETE CASCADE,
  season_player_id UUID NOT NULL REFERENCES season_players(id),
  acquired_via TEXT NOT NULL CHECK (acquired_via IN ('auction','retention','rtm')),
  purchase_price_lakhs INT NOT NULL CHECK (purchase_price_lakhs >= 0),
  in_playing_xi BOOLEAN NOT NULL DEFAULT false,
  is_substitute BOOLEAN NOT NULL DEFAULT false,
  is_captain BOOLEAN NOT NULL DEFAULT false,
  is_wicketkeeper BOOLEAN NOT NULL DEFAULT false,
  batting_order INT CHECK (batting_order IS NULL OR batting_order BETWEEN 1 AND 11),
  bowling_phase TEXT,
  UNIQUE (room_id, season_player_id)
);

-- 13. Tournament, Matches, Innings, Deliveries, Scorecards, Points Table & Awards
CREATE TABLE IF NOT EXISTS tournament_fixtures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN ('league','qualifier_1','eliminator','qualifier_2','final')),
  match_number INT NOT NULL,
  home_room_team_id UUID REFERENCES room_teams(id),
  away_room_team_id UUID REFERENCES room_teams(id),
  venue TEXT,
  scheduled_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','completed','no_result'))
);

CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id UUID UNIQUE NOT NULL REFERENCES tournament_fixtures(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('auto_sim','manual_3d','multiplayer_3d','practice')),
  overs_per_innings INT NOT NULL CHECK (overs_per_innings BETWEEN 1 AND 20),
  toss_winner_team_id UUID REFERENCES room_teams(id),
  toss_decision TEXT CHECK (toss_decision IN ('bat','bowl')),
  winner_team_id UUID REFERENCES room_teams(id),
  result_summary TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','live','completed','no_result'))
);

CREATE TABLE IF NOT EXISTS innings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  innings_number INT NOT NULL CHECK (innings_number BETWEEN 1 AND 4),
  batting_team_id UUID NOT NULL REFERENCES room_teams(id),
  bowling_team_id UUID NOT NULL REFERENCES room_teams(id),
  total_runs INT NOT NULL DEFAULT 0,
  wickets INT NOT NULL DEFAULT 0 CHECK (wickets BETWEEN 0 AND 10),
  legal_balls INT NOT NULL DEFAULT 0,
  extras_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (match_id, innings_number)
);

CREATE TABLE IF NOT EXISTS deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  innings_id UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE,
  sequence_no INT NOT NULL,
  over_number INT NOT NULL,
  ball_in_over INT NOT NULL,
  is_legal BOOLEAN NOT NULL,
  striker_id UUID NOT NULL REFERENCES season_players(id),
  non_striker_id UUID NOT NULL REFERENCES season_players(id),
  bowler_id UUID NOT NULL REFERENCES season_players(id),
  runs_batter INT NOT NULL DEFAULT 0,
  runs_extras INT NOT NULL DEFAULT 0,
  extra_type TEXT CHECK (extra_type IN ('wide','no_ball','bye','leg_bye')),
  is_wicket BOOLEAN NOT NULL DEFAULT false,
  wicket_type TEXT CHECK (wicket_type IN ('bowled','caught','lbw','run_out','stumped','hit_wicket')),
  dismissed_player_id UUID REFERENCES season_players(id),
  fielder_id UUID REFERENCES season_players(id),
  commentary TEXT,
  UNIQUE (innings_id, sequence_no)
);

CREATE TABLE IF NOT EXISTS scorecards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  innings_id UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE,
  season_player_id UUID NOT NULL REFERENCES season_players(id),
  batting_json JSONB,
  bowling_json JSONB,
  fielding_json JSONB,
  UNIQUE (innings_id, season_player_id)
);

CREATE TABLE IF NOT EXISTS points_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  room_team_id UUID NOT NULL REFERENCES room_teams(id) ON DELETE CASCADE,
  played INT NOT NULL DEFAULT 0,
  won INT NOT NULL DEFAULT 0,
  lost INT NOT NULL DEFAULT 0,
  tied INT NOT NULL DEFAULT 0,
  no_result INT NOT NULL DEFAULT 0,
  points INT NOT NULL DEFAULT 0,
  runs_scored INT NOT NULL DEFAULT 0,
  balls_faced INT NOT NULL DEFAULT 0,
  runs_conceded INT NOT NULL DEFAULT 0,
  balls_bowled INT NOT NULL DEFAULT 0,
  net_run_rate NUMERIC(8,4) NOT NULL DEFAULT 0,
  UNIQUE (room_id, room_team_id)
);

CREATE TABLE IF NOT EXISTS player_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  award_type TEXT NOT NULL CHECK (award_type IN ('orange_cap','purple_cap','mvp','emerging_player','final_potm')),
  season_player_id UUID NOT NULL REFERENCES season_players(id),
  metric_value NUMERIC,
  notes TEXT
);

-- Enable Row-Level Security on ALL public tables (all writes go strictly through backend service_role)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_strategies ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE squad_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_fixtures ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE innings ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE scorecards ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_awards ENABLE ROW LEVEL SECURITY;

-- Public read policies for non-sensitive reference catalog
DROP POLICY IF EXISTS "Public read teams" ON teams;
CREATE POLICY "Public read teams"
  ON teams FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read seasons" ON auction_seasons;
CREATE POLICY "Public read seasons"
  ON auction_seasons FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read ai strategies" ON ai_strategies;
CREATE POLICY "Public read ai strategies"
  ON ai_strategies FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read verified players" ON players;
CREATE POLICY "Public read verified players"
  ON players FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read season players" ON season_players;
CREATE POLICY "Public read season players"
  ON season_players FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read player statistics" ON player_statistics;
CREATE POLICY "Public read player statistics"
  ON player_statistics FOR SELECT TO anon, authenticated USING (true);
