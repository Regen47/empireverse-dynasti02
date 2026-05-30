/*
  # EmpireVerse: Dynasty of Civilizations - Core Schema

  1. New Tables
    - `players` - Player accounts with selected civilization
    - `kingdoms` - Kingdom/city progression for each player
    - `citizens` - AI citizens with full autonomy attributes
    - `citizen_relationships` - Family and social relationships between citizens
    - `buildings` - Constructed buildings in each kingdom
    - `resources` - Current resource stockpiles
    - `military_units` - Military units and armies
    - `technologies` - Researched technologies
    - `dynasties` - Ruling dynasties with heirs
    - `laws` - Kingdom laws and policies
    - `diplomacy` - Diplomatic relations between kingdoms
    - `world_events` - Historical and active world events
    - `dark_factions` - Bandits, pirates, secret societies
    - `crimes` - Criminal activities and reports
    - `intelligence_operations` - Spy and intelligence missions
    - `game_settings` - Player-specific game settings

  2. Security
    - RLS enabled on all tables
    - Players can only access their own data
    - Proper authentication checks on all policies

  3. Important Notes
    - Uses uuid primary keys throughout
    - Timestamps for progression tracking
    - Comprehensive citizen simulation system
    - Supports offline progression tracking
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Players table
CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  civilization text NOT NULL CHECK (civilization IN ('roman', 'ottoman', 'eastern', 'northern', 'desert')),
  created_at timestamptz DEFAULT now(),
  last_active timestamptz DEFAULT now(),
  total_play_time integer DEFAULT 0,
  UNIQUE(user_id)
);

-- Kingdoms table
CREATE TABLE IF NOT EXISTS kingdoms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid REFERENCES players(id) ON DELETE CASCADE,
  name text NOT NULL,
  progression_level text NOT NULL DEFAULT 'village' CHECK (progression_level IN ('village', 'town', 'city', 'province', 'kingdom', 'empire')),
  population integer DEFAULT 10,
  max_population integer DEFAULT 100,
  prestige integer DEFAULT 0,
  stability integer DEFAULT 80,
  happiness integer DEFAULT 70,
  treasury_gold integer DEFAULT 1000,
  tax_rate integer DEFAULT 10,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(player_id)
);

-- Resources table
CREATE TABLE IF NOT EXISTS resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  food integer DEFAULT 100,
  wood integer DEFAULT 50,
  stone integer DEFAULT 30,
  iron integer DEFAULT 20,
  gold integer DEFAULT 500,
  production_food integer DEFAULT 0,
  production_wood integer DEFAULT 0,
  production_stone integer DEFAULT 0,
  production_iron integer DEFAULT 0,
  production_gold integer DEFAULT 0,
  storage_capacity integer DEFAULT 1000,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(kingdom_id)
);

-- Citizens table
CREATE TABLE IF NOT EXISTS citizens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  name text NOT NULL,
  age integer NOT NULL DEFAULT 18,
  gender text NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female')),
  profession text DEFAULT 'farmer' CHECK (profession IN ('farmer', 'miner', 'lumberjack', 'blacksmith', 'merchant', 'fisherman', 'sailor', 'scholar', 'priest', 'soldier', 'archer', 'cavalry', 'spy', 'governor', 'noble', 'heir', 'ruler', 'child', 'unemployed')),
  wealth integer DEFAULT 10,
  loyalty integer DEFAULT 70,
  ambition integer DEFAULT 30,
  happiness integer DEFAULT 60,
  health integer DEFAULT 100,
  is_alive boolean DEFAULT true,
  personality_traits text[] DEFAULT ARRAY[]::text[],
  spouse_id uuid REFERENCES citizens(id),
  father_id uuid REFERENCES citizens(id),
  mother_id uuid REFERENCES citizens(id),
  birth_year integer,
  death_year integer,
  achievements text[] DEFAULT ARRAY[]::text[],
  is_noble boolean DEFAULT false,
  is_hero boolean DEFAULT false,
  is_criminal boolean DEFAULT false,
  criminal_level integer DEFAULT 0,
  military_rank text,
  governor_province text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Buildings table
CREATE TABLE IF NOT EXISTS buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  building_type text NOT NULL CHECK (building_type IN ('farm', 'market', 'warehouse', 'trade_center', 'royal_bank', 'barracks', 'fort', 'watch_tower', 'military_academy', 'library', 'university', 'observatory', 'palace', 'senate', 'tax_office', 'court_house', 'port', 'shipyard', 'granary', 'mine', 'lumber_mill', 'blacksmith_workshop', 'temple', 'cathedral', 'inn', 'tavern', 'wall', 'guard_post')),
  level integer DEFAULT 1,
  is_active boolean DEFAULT true,
  construction_progress integer DEFAULT 100,
  construction_started_at timestamptz,
  workers_assigned integer DEFAULT 0,
  efficiency integer DEFAULT 100,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Military units table
CREATE TABLE IF NOT EXISTS military_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  unit_type text NOT NULL CHECK (unit_type IN ('legionnaire', 'infantry', 'archer', 'cavalry', 'royal_guard', 'naval_fleet', 'siege_engine', 'scout')),
  count integer DEFAULT 1,
  experience integer DEFAULT 0,
  morale integer DEFAULT 100,
  equipment_level integer DEFAULT 1,
  commander_id uuid REFERENCES citizens(id),
  is_garrisoned boolean DEFAULT true,
  location text DEFAULT 'capital',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Technologies table (technology progress)
CREATE TABLE IF NOT EXISTS technologies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  tech_branch text NOT NULL CHECK (tech_branch IN ('agriculture', 'military', 'economy', 'administration', 'maritime', 'engineering')),
  tech_name text NOT NULL,
  tech_level integer DEFAULT 0,
  research_progress integer DEFAULT 0,
  research_priority integer DEFAULT 0,
  is_maxed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(kingdom_id, tech_branch, tech_name)
);

-- Dynasties table
CREATE TABLE IF NOT EXISTS dynasties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  name text NOT NULL,
  founder_id uuid REFERENCES citizens(id),
  current_ruler_id uuid REFERENCES citizens(id),
  primary_heir_id uuid REFERENCES citizens(id),
  dynasty_prestige integer DEFAULT 0,
  generations integer DEFAULT 1,
  founding_date timestamptz DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Laws table
CREATE TABLE IF NOT EXISTS laws (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  law_type text NOT NULL,
  law_name text NOT NULL,
  severity integer DEFAULT 50,
  is_active boolean DEFAULT true,
  enacted_at timestamptz DEFAULT now(),
  effects jsonb DEFAULT '{}'
);

-- Diplomacy table
CREATE TABLE IF NOT EXISTS diplomacy (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  target_kingdom_id uuid,
  relation_type text CHECK (relation_type IN ('neutral', 'friendly', 'alliance', 'war', 'trade_agreement', 'non_aggression_pact', 'vassal', 'overlord')),
  relation_score integer DEFAULT 0,
  treaties jsonb DEFAULT '[]',
  agreements jsonb DEFAULT '[]',
  updated_at timestamptz DEFAULT now()
);

-- World Events table
CREATE TABLE IF NOT EXISTS world_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('plague', 'drought', 'earthquake', 'barbarian_invasion', 'trade_boom', 'religious_conflict', 'civil_war', 'discovery', 'festival', 'harvest', 'famine', 'gold_rush', 'epidemic', 'refugee_crisis')),
  event_name text NOT NULL,
  description text,
  severity integer DEFAULT 50,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  is_active boolean DEFAULT true,
  effects jsonb DEFAULT '{}',
  casualties integer DEFAULT 0,
  economic_impact integer DEFAULT 0
);

-- Dark Factions table
CREATE TABLE IF NOT EXISTS dark_factions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  faction_type text NOT NULL CHECK (faction_type IN ('bandits', 'pirates', 'secret_society', 'rebels', 'traitor_nobles')),
  name text NOT NULL,
  leader_id uuid REFERENCES citizens(id),
  member_count integer DEFAULT 5,
  power integer DEFAULT 10,
  influence integer DEFAULT 0,
  threat_level integer DEFAULT 0,
  territory text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Crimes table
CREATE TABLE IF NOT EXISTS crimes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  criminal_id uuid REFERENCES citizens(id),
  crime_type text NOT NULL CHECK (crime_type IN ('theft', 'assault', 'murder', 'treason', 'corruption', 'smuggling', 'fraud', 'espionage', 'conspiracy', 'rebellion')),
  description text,
  severity integer DEFAULT 50,
  reported_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  is_resolved boolean DEFAULT false,
  victim_id uuid REFERENCES citizens(id),
  witness_count integer DEFAULT 0,
  evidence_level integer DEFAULT 0
);

-- Intelligence operations table
CREATE TABLE IF NOT EXISTS intelligence_operations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  operation_type text NOT NULL CHECK (operation_type IN ('spying', 'counter_intelligence', 'assassination', 'sabotage', 'propaganda', 'coup_support', 'extraction')),
  target_kingdom_id uuid,
  target_citizen_id uuid REFERENCES citizens(id),
  spy_id uuid REFERENCES citizens(id),
  success_chance integer DEFAULT 50,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  is_active boolean DEFAULT true,
  is_successful boolean,
  gathered_intelligence jsonb DEFAULT '{}'
);

-- Offline progress tracking
CREATE TABLE IF NOT EXISTS offline_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kingdom_id uuid REFERENCES kingdoms(id) ON DELETE CASCADE,
  offline_started_at timestamptz NOT NULL,
  online_at timestamptz NOT NULL,
  population_change integer DEFAULT 0,
  births integer DEFAULT 0,
  deaths integer DEFAULT 0,
  food_produced integer DEFAULT 0,
  wood_produced integer DEFAULT 0,
  stone_produced integer DEFAULT 0,
  iron_produced integer DEFAULT 0,
  gold_produced integer DEFAULT 0,
  crimes_committed integer DEFAULT 0,
  crimes_resolved integer DEFAULT 0,
  events_triggered integer DEFAULT 0,
  battles_fought integer DEFAULT 0,
  battles_won integer DEFAULT 0,
  buildings_completed integer DEFAULT 0,
  research_completed integer DEFAULT 0,
  report jsonb DEFAULT '{}'
);

-- Game settings
CREATE TABLE IF NOT EXISTS game_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid REFERENCES players(id) ON DELETE CASCADE,
  sound_enabled boolean DEFAULT true,
  music_enabled boolean DEFAULT true,
  notifications_enabled boolean DEFAULT true,
  auto_save_interval integer DEFAULT 300,
  game_speed integer DEFAULT 1,
  language text DEFAULT 'en',
  theme text DEFAULT 'dark',
  UNIQUE(player_id)
);

-- Enable RLS on all tables
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE kingdoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE citizens ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE military_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE dynasties ENABLE ROW LEVEL SECURITY;
ALTER TABLE laws ENABLE ROW LEVEL SECURITY;
ALTER TABLE diplomacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE world_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE dark_factions ENABLE ROW LEVEL SECURITY;
ALTER TABLE crimes ENABLE ROW LEVEL SECURITY;
ALTER TABLE intelligence_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE offline_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for players table
CREATE POLICY "Players can view own data"
  ON players FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Players can update own data"
  ON players FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Players can insert own data"
  ON players FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create policies for kingdoms table
CREATE POLICY "Users can view own kingdom"
  ON kingdoms FOR SELECT
  TO authenticated
  USING (player_id IN (SELECT id FROM players WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own kingdom"
  ON kingdoms FOR UPDATE
  TO authenticated
  USING (player_id IN (SELECT id FROM players WHERE user_id = auth.uid()))
  WITH CHECK (player_id IN (SELECT id FROM players WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own kingdom"
  ON kingdoms FOR INSERT
  TO authenticated
  WITH CHECK (player_id IN (SELECT id FROM players WHERE user_id = auth.uid()));

-- Create policies for resources table
CREATE POLICY "Users can manage own resources"
  ON resources FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for citizens table
CREATE POLICY "Users can manage own citizens"
  ON citizens FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for buildings table
CREATE POLICY "Users can manage own buildings"
  ON buildings FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for military_units table
CREATE POLICY "Users can manage own military"
  ON military_units FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for technologies table
CREATE POLICY "Users can manage own technologies"
  ON technologies FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for dynasties table
CREATE POLICY "Users can manage own dynasties"
  ON dynasties FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for laws table
CREATE POLICY "Users can manage own laws"
  ON laws FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for diplomacy table
CREATE POLICY "Users can manage own diplomacy"
  ON diplomacy FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for world_events table
CREATE POLICY "Users can manage own world events"
  ON world_events FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for dark_factions table
CREATE POLICY "Users can manage own dark factions"
  ON dark_factions FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for crimes table
CREATE POLICY "Users can manage own crimes"
  ON crimes FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for intelligence_operations table
CREATE POLICY "Users can manage own intelligence"
  ON intelligence_operations FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for offline_progress table
CREATE POLICY "Users can manage own offline progress"
  ON offline_progress FOR ALL
  TO authenticated
  USING (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())))
  WITH CHECK (kingdom_id IN (SELECT id FROM kingdoms WHERE player_id IN (SELECT id FROM players WHERE user_id = auth.uid())));

-- Create policies for game_settings table
CREATE POLICY "Users can manage own game settings"
  ON game_settings FOR ALL
  TO authenticated
  USING (player_id IN (SELECT id FROM players WHERE user_id = auth.uid()))
  WITH CHECK (player_id IN (SELECT id FROM players WHERE user_id = auth.uid()));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_citizens_kingdom_id ON citizens(kingdom_id);
CREATE INDEX IF NOT EXISTS idx_buildings_kingdom_id ON buildings(kingdom_id);
CREATE INDEX IF NOT EXISTS idx_military_kingdom_id ON military_units(kingdom_id);
CREATE INDEX IF NOT EXISTS idx_technologies_kingdom_id ON technologies(kingdom_id);
CREATE INDEX IF NOT EXISTS idx_events_kingdom_id ON world_events(kingdom_id);
CREATE INDEX IF NOT EXISTS idx_crimes_kingdom_id ON crimes(kingdom_id);
CREATE INDEX IF NOT EXISTS idx_citizens_alive ON citizens(kingdom_id, is_alive);
CREATE INDEX IF NOT EXISTS idx_factions_kingdom_id ON dark_factions(kingdom_id);
