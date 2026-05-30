// EmpireVerse: Dynasty of Civilizations - Game Types

export type Civilization = 'roman' | 'ottoman' | 'eastern' | 'northern' | 'desert';

export type ProgressionLevel = 'village' | 'town' | 'city' | 'province' | 'kingdom' | 'empire';

export type Profession =
  | 'farmer'
  | 'miner'
  | 'lumberjack'
  | 'blacksmith'
  | 'merchant'
  | 'fisherman'
  | 'sailor'
  | 'scholar'
  | 'priest'
  | 'soldier'
  | 'archer'
  | 'cavalry'
  | 'spy'
  | 'governor'
  | 'noble'
  | 'heir'
  | 'ruler'
  | 'child'
  | 'unemployed';

export type PersonalityTrait =
  | 'hardworking'
  | 'genius'
  | 'brave'
  | 'loyal'
  | 'ambitious'
  | 'greedy'
  | 'corrupt'
  | 'charismatic'
  | 'intelligent'
  | 'ruthless';

export type BuildingType =
  | 'farm'
  | 'market'
  | 'warehouse'
  | 'trade_center'
  | 'royal_bank'
  | 'barracks'
  | 'fort'
  | 'watch_tower'
  | 'military_academy'
  | 'library'
  | 'university'
  | 'observatory'
  | 'palace'
  | 'senate'
  | 'tax_office'
  | 'court_house'
  | 'port'
  | 'shipyard'
  | 'granary'
  | 'mine'
  | 'lumber_mill'
  | 'blacksmith_workshop'
  | 'temple'
  | 'cathedral'
  | 'inn'
  | 'tavern'
  | 'wall'
  | 'guard_post';

export type MilitaryUnitType =
  | 'legionnaire'
  | 'infantry'
  | 'archer'
  | 'cavalry'
  | 'royal_guard'
  | 'naval_fleet'
  | 'siege_engine'
  | 'scout';

export type TechBranch = 'agriculture' | 'military' | 'economy' | 'administration' | 'maritime' | 'engineering';

export type EventType =
  | 'plague'
  | 'drought'
  | 'earthquake'
  | 'barbarian_invasion'
  | 'trade_boom'
  | 'religious_conflict'
  | 'civil_war'
  | 'discovery'
  | 'festival'
  | 'harvest'
  | 'famine'
  | 'gold_rush'
  | 'epidemic'
  | 'refugee_crisis';

export type DarkFactionType = 'bandits' | 'pirates' | 'secret_society' | 'rebels' | 'traitor_nobles';

export type CrimeType =
  | 'theft'
  | 'assault'
  | 'murder'
  | 'treason'
  | 'corruption'
  | 'smuggling'
  | 'fraud'
  | 'espionage'
  | 'conspiracy'
  | 'rebellion';

export type RelationType =
  | 'neutral'
  | 'friendly'
  | 'alliance'
  | 'war'
  | 'trade_agreement'
  | 'non_aggression_pact'
  | 'vassal'
  | 'overlord';

export type OperationType =
  | 'spying'
  | 'counter_intelligence'
  | 'assassination'
  | 'sabotage'
  | 'propaganda'
  | 'coup_support'
  | 'extraction';

export interface Player {
  id: string;
  user_id: string;
  display_name: string;
  civilization: Civilization;
  created_at: string;
  last_active: string;
  total_play_time: number;
}

export interface Kingdom {
  id: string;
  player_id: string;
  name: string;
  progression_level: ProgressionLevel;
  population: number;
  max_population: number;
  prestige: number;
  stability: number;
  happiness: number;
  treasury_gold: number;
  tax_rate: number;
  created_at: string;
  updated_at: string;
}

export interface Resources {
  id: string;
  kingdom_id: string;
  food: number;
  wood: number;
  stone: number;
  iron: number;
  gold: number;
  production_food: number;
  production_wood: number;
  production_stone: number;
  production_iron: number;
  production_gold: number;
  storage_capacity: number;
  updated_at: string;
}

export interface Citizen {
  id: string;
  kingdom_id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  profession: Profession;
  wealth: number;
  loyalty: number;
  ambition: number;
  happiness: number;
  health: number;
  is_alive: boolean;
  personality_traits: PersonalityTrait[];
  spouse_id?: string;
  father_id?: string;
  mother_id?: string;
  birth_year: number;
  death_year?: number;
  achievements: string[];
  is_noble: boolean;
  is_hero: boolean;
  is_criminal: boolean;
  criminal_level: number;
  military_rank?: string;
  governor_province?: string;
  created_at: string;
  updated_at: string;
}

export interface Building {
  id: string;
  kingdom_id: string;
  building_type: BuildingType;
  level: number;
  is_active: boolean;
  construction_progress: number;
  construction_started_at?: string;
  workers_assigned: number;
  efficiency: number;
  created_at: string;
  updated_at: string;
}

export interface MilitaryUnit {
  id: string;
  kingdom_id: string;
  unit_type: MilitaryUnitType;
  count: number;
  experience: number;
  morale: number;
  equipment_level: number;
  commander_id?: string;
  is_garrisoned: boolean;
  location: string;
  created_at: string;
  updated_at: string;
}

export interface Technology {
  id: string;
  kingdom_id: string;
  tech_branch: TechBranch;
  tech_name: string;
  tech_level: number;
  research_progress: number;
  research_priority: number;
  is_maxed: boolean;
  created_at: string;
}

export interface Dynasty {
  id: string;
  kingdom_id: string;
  name: string;
  founder_id?: string;
  current_ruler_id?: string;
  primary_heir_id?: string;
  dynasty_prestige: number;
  generations: number;
  founding_date: string;
  is_active: boolean;
}

export interface Law {
  id: string;
  kingdom_id: string;
  law_type: string;
  law_name: string;
  severity: number;
  is_active: boolean;
  enacted_at: string;
  effects: Record<string, unknown>;
}

export interface Diplomacy {
  id: string;
  kingdom_id: string;
  target_kingdom_id?: string;
  relation_type: RelationType;
  relation_score: number;
  treaties: string[];
  agreements: string[];
  updated_at: string;
}

export interface WorldEvent {
  id: string;
  kingdom_id: string;
  event_type: EventType;
  event_name: string;
  description?: string;
  severity: number;
  started_at: string;
  ended_at?: string;
  is_active: boolean;
  effects: Record<string, unknown>;
  casualties: number;
  economic_impact: number;
}

export interface DarkFaction {
  id: string;
  kingdom_id: string;
  faction_type: DarkFactionType;
  name: string;
  leader_id?: string;
  member_count: number;
  power: number;
  influence: number;
  threat_level: number;
  territory?: string;
  is_active: boolean;
  created_at: string;
}

export interface Crime {
  id: string;
  kingdom_id: string;
  criminal_id?: string;
  crime_type: CrimeType;
  description?: string;
  severity: number;
  reported_at: string;
  resolved_at?: string;
  is_resolved: boolean;
  victim_id?: string;
  witness_count: number;
  evidence_level: number;
}

export interface IntelligenceOperation {
  id: string;
  kingdom_id: string;
  operation_type: OperationType;
  target_kingdom_id?: string;
  target_citizen_id?: string;
  spy_id?: string;
  success_chance: number;
  started_at: string;
  completed_at?: string;
  is_active: boolean;
  is_successful?: boolean;
  gathered_intelligence: Record<string, unknown>;
}

export interface OfflineProgress {
  id: string;
  kingdom_id: string;
  offline_started_at: string;
  online_at: string;
  population_change: number;
  births: number;
  deaths: number;
  food_produced: number;
  wood_produced: number;
  stone_produced: number;
  iron_produced: number;
  gold_produced: number;
  crimes_committed: number;
  crimes_resolved: number;
  events_triggered: number;
  battles_fought: number;
  battles_won: number;
  buildings_completed: number;
  research_completed: number;
  report: Record<string, unknown>;
}

export interface GameSettings {
  id: string;
  player_id: string;
  sound_enabled: boolean;
  music_enabled: boolean;
  notifications_enabled: boolean;
  auto_save_interval: number;
  game_speed: number;
  language: string;
  theme: string;
}

// Game state interfaces
export interface GameState {
  player: Player | null;
  kingdom: Kingdom | null;
  resources: Resources | null;
  citizens: Citizen[];
  buildings: Building[];
  military: MilitaryUnit[];
  technologies: Technology[];
  dynasty: Dynasty | null;
  laws: Law[];
  diplomacy: Diplomacy[];
  worldEvents: WorldEvent[];
  darkFactions: DarkFaction[];
  crimes: Crime[];
  intelligence: IntelligenceOperation[];
  settings: GameSettings | null;
  isLoading: boolean;
  error: string | null;
}

export interface CivBonuses {
  name: string;
  description: string;
  bonuses: {
    military_strength?: number;
    construction_speed?: number;
    economic_bonus?: number;
    citizen_loyalty?: number;
    technology_speed?: number;
    warrior_strength?: number;
    trade_bonus?: number;
  };
}

export interface BuildingDef {
  name: string;
  type: BuildingType;
  category: 'economy' | 'military' | 'research' | 'government' | 'special';
  description: string;
  base_cost: Resources;
  build_time: number;
  effects: {
    production?: Partial<Resources>;
    population?: number;
    storage?: number;
    military?: number;
    research_bonus?: number;
    stability?: number;
    happiness?: number;
    crime_reduction?: number;
  };
  max_level: number;
  prerequisites?: BuildingType[];
}

export interface TechDef {
  name: string;
  branch: TechBranch;
  description: string;
  cost: number;
  research_time: number;
  effects: Record<string, number>;
  prerequisites?: string[];
  unlocks?: string[];
}

export const CIVILIZATIONS: Record<Civilization, CivBonuses> = {
  roman: {
    name: 'Roman Empire',
    description: 'Strong military and faster infrastructure construction.',
    bonuses: { military_strength: 25, construction_speed: 20 },
  },
  ottoman: {
    name: 'Ottoman Sultanate',
    description: 'Strong economy and higher citizen loyalty.',
    bonuses: { economic_bonus: 25, citizen_loyalty: 20 },
  },
  eastern: {
    name: 'Eastern Dynasty',
    description: 'Faster technological research and development.',
    bonuses: { technology_speed: 30 },
  },
  northern: {
    name: 'Northern Kingdom',
    description: 'Strong warriors and enhanced combat abilities.',
    bonuses: { warrior_strength: 30, military_strength: 15 },
  },
  desert: {
    name: 'Desert Kingdom',
    description: 'Superior trade routes and merchant bonuses.',
    bonuses: { trade_bonus: 35, economic_bonus: 15 },
  },
};

export const PROFESSIONS: Record<Profession, { name: string; category: string; baseIncome: number }> = {
  farmer: { name: 'Farmer', category: 'economy', baseIncome: 5 },
  miner: { name: 'Miner', category: 'economy', baseIncome: 8 },
  lumberjack: { name: 'Lumberjack', category: 'economy', baseIncome: 6 },
  blacksmith: { name: 'Blacksmith', category: 'economy', baseIncome: 12 },
  merchant: { name: 'Merchant', category: 'economy', baseIncome: 20 },
  fisherman: { name: 'Fisherman', category: 'economy', baseIncome: 7 },
  sailor: { name: 'Sailor', category: 'military', baseIncome: 10 },
  scholar: { name: 'Scholar', category: 'research', baseIncome: 15 },
  priest: { name: 'Priest', category: 'religion', baseIncome: 8 },
  soldier: { name: 'Soldier', category: 'military', baseIncome: 8 },
  archer: { name: 'Archer', category: 'military', baseIncome: 8 },
  cavalry: { name: 'Cavalry', category: 'military', baseIncome: 12 },
  spy: { name: 'Spy', category: 'intelligence', baseIncome: 15 },
  governor: { name: 'Governor', category: 'government', baseIncome: 25 },
  noble: { name: 'Noble', category: 'nobility', baseIncome: 30 },
  heir: { name: 'Heir', category: 'nobility', baseIncome: 0 },
  ruler: { name: 'Ruler', category: 'government', baseIncome: 0 },
  child: { name: 'Child', category: 'none', baseIncome: 0 },
  unemployed: { name: 'Unemployed', category: 'none', baseIncome: 0 },
};

export const PERSONALITY_TRAITS: Record<PersonalityTrait, { name: string; description: string }> = {
  hardworking: { name: 'Hardworking', description: 'Works longer and produces more resources.' },
  genius: { name: 'Genius', description: 'Learns faster and innovates more.' },
  brave: { name: 'Brave', description: 'Higher morale in battle and risks.' },
  loyal: { name: 'Loyal', description: 'Never betrays and stays faithful.' },
  ambitious: { name: 'Ambitious', description: 'Seeks promotion and greater achievements.' },
  greedy: { name: 'Greed', description: 'Accumulates wealth but may cause conflict.' },
  corrupt: { name: 'Corrupt', description: 'Accepts bribes and undermines trust.' },
  charismatic: { name: 'Charismatic', description: 'Influences others and leads well.' },
  intelligent: { name: 'Intelligent', description: 'Makes better decisions and strategies.' },
  ruthless: { name: 'Ruthless', description: 'Eliminates rivals without hesitation.' },
};

export const PROGRESSION_REQUIREMENTS: Record<ProgressionLevel, { population: number; buildings: number; prestige: number }> = {
  village: { population: 0, buildings: 0, prestige: 0 },
  town: { population: 100, buildings: 5, prestige: 100 },
  city: { population: 500, buildings: 15, prestige: 500 },
  province: { population: 2000, buildings: 30, prestige: 1500 },
  kingdom: { population: 5000, buildings: 50, prestige: 5000 },
  empire: { population: 15000, buildings: 80, prestige: 15000 },
};
