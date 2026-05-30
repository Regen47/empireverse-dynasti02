// EmpireVerse Game Engine - Simulates autonomous citizen behavior and kingdom progression

import { supabase } from './supabase';
import type {
  Kingdom,
  Citizen,
  Building,
  Resources,
  MilitaryUnit,
  WorldEvent,
  DarkFaction,
  Crime,
  Civilization,
  Profession,
  PersonalityTrait,
} from '../types/game';
import { PROFESSIONS, CIVILIZATIONS, PROGRESSION_REQUIREMENTS } from '../types/game';

// Name generators
const MALE_NAMES = [
  'Marcus', 'Julius', 'Aurelius', 'Hadrian', 'Titus', 'Severus', 'Constantine', 'Valerius',
  'Cassius', 'Brutus', 'Felix', 'Maximus', 'Aldric', 'Edmund', 'Gregory', 'Richard',
  'William', 'Thomas', 'Henry', 'Robert', 'Ahmed', 'Mehmed', 'Suleiman', 'Omar',
  'Ali', 'Hassan', 'Ibrahim', 'Khalid', 'Chen', 'Wei', 'Liu', 'Zhang', 'Ming',
  'Erik', 'Bjorn', 'Ragnar', 'Sigurd', 'Harald', 'Omar', 'Salah', 'Rashid',
];

const FEMALE_NAMES = [
  'Julia', 'Aurelia', 'Claudia', 'Livia', 'Octavia', 'Valeria', 'Helena', 'Flavia',
  'Aemilia', 'Cornelia', 'Elizabeth', 'Margaret', 'Eleanor', 'Catherine', 'Isabella',
  'Fatima', 'Khadija', 'Aisha', 'Zaynab', 'Maryam', 'Layla', 'Yasmin', 'Mei',
  'Lin', 'Zhang', 'Xiu', 'Astrid', 'Freya', 'Ingrid', 'Sigrid', 'Helga',
];

const SURNAMES = [
  'Valerius', 'Aurelius', 'Caesar', 'Pompey', 'Cicero', 'Cato', 'Scipio', 'Fabian',
  'Othman', 'Seljuk', 'Osman', 'Tamerlane', 'Khan', 'Shah', 'Ming', 'Tang',
  'Song', 'Han', 'Stark', 'Lannister', 'Baratheon', 'Tyrell', 'Greyjoy',
  'Al-Ghazi', 'Al-Rashid', 'Al-Mansur', 'Windrunner', 'Ironside', 'Stormborn',
];

export function generateName(gender: 'male' | 'female'): string {
  const firstNamePool = gender === 'male' ? MALE_NAMES : FEMALE_NAMES;
  const firstName = firstNamePool[Math.floor(Math.random() * firstNamePool.length)];
  const surname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
  return `${firstName} ${surname}`;
}

export function generateAge(min: number = 18, max: number = 60): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateTraits(count: number = 2): PersonalityTrait[] {
  const traits: PersonalityTrait[] = [
    'hardworking', 'genius', 'brave', 'loyal', 'ambitious',
    'greedy', 'corrupt', 'charismatic', 'intelligent', 'ruthless',
  ];
  const selected: PersonalityTrait[] = [];
  while (selected.length < count && traits.length > 0) {
    const index = Math.floor(Math.random() * traits.length);
    selected.push(traits.splice(index, 1)[0]);
  }
  return selected;
}

export function getProfessionForAge(age: number, isNoble: boolean = false): Profession {
  if (age < 16) return 'child';
  if (isNoble) return Math.random() > 0.7 ? 'governor' : 'noble';

  const professions: Profession[] = [
    'farmer', 'farmer', 'farmer', 'farmer',
    'miner', 'lumberjack', 'blacksmith', 'merchant',
    'fisherman', 'sailor', 'scholar', 'priest',
    'soldier', 'archer', 'cavalry', 'spy',
  ];
  return professions[Math.floor(Math.random() * professions.length)];
}

export function getCivilizationBonus(civ: Civilization, bonusType: string): number {
  const bonuses = CIVILIZATIONS[civ]?.bonuses || {};
  return (bonuses as Record<string, number>)[bonusType] || 0;
}

export function calculateProduction(building: Building, workers: number): Record<string, number> {
  const baseProduction: Record<string, Record<string, number>> = {
    farm: { food: 10 },
    mine: { iron: 5, stone: 3 },
    lumber_mill: { wood: 8 },
    market: { gold: 15 },
    blacksmith_workshop: { gold: 8, iron: -2 },
    port: { gold: 12 },
  };

  const production = baseProduction[building.building_type] || {};
  const multiplier = 1 + (building.efficiency / 100) * (workers / 10) * (1 + building.level * 0.2);

  const result: Record<string, number> = {};
  for (const [resource, amount] of Object.entries(production)) {
    result[resource] = Math.floor(amount * multiplier);
  }
  return result;
}

export function calculateCitizenIncome(citizen: Citizen): number {
  const baseIncome = PROFESSIONS[citizen.profession]?.baseIncome || 0;
  const traitMultiplier = citizen.personality_traits.includes('hardworking') ? 1.2 : 1;
  const charismaBonus = citizen.personality_traits.includes('charismatic') ? 0.1 : 0;
  const healthModifier = citizen.health / 100;

  return Math.floor(baseIncome * traitMultiplier * (1 + charismaBonus) * healthModifier);
}

export function calculateHappiness(citizen: Citizen, kingdom: Kingdom): number {
  let happiness = 50;

  // Wealth effects
  if (citizen.wealth > 100) happiness += 10;
  if (citizen.wealth > 500) happiness += 10;
  if (citizen.wealth < 20) happiness -= 15;

  // Health effects
  happiness += (citizen.health - 50) / 5;

  // Profession satisfaction
  if (citizen.profession === 'noble' || citizen.profession === 'governor') happiness += 15;
  if (citizen.profession === 'unemployed') happiness -= 20;

  // Kingdom effects
  happiness += (kingdom.happiness - 50) / 10;
  happiness += (kingdom.stability - 50) / 10;

  // Tax burden
  if (kingdom.tax_rate > 20) happiness -= (kingdom.tax_rate - 20);

  return Math.max(0, Math.min(100, happiness));
}

export function calculateLoyalty(citizen: Citizen, kingdom: Kingdom, civ: Civilization): number {
  let loyalty = 60;

  // Civilization bonuses
  if (civ === 'ottoman') loyalty += getCivilizationBonus(civ, 'citizen_loyalty');

  // Noble status
  if (citizen.is_noble) loyalty += 20;
  if (citizen.profession === 'ruler' || citizen.profession === 'heir') loyalty = 100;

  // Trait effects
  if (citizen.personality_traits.includes('loyal')) loyalty += 20;
  if (citizen.personality_traits.includes('ambitious')) loyalty -= 10;
  if (citizen.personality_traits.includes('greedy')) loyalty -= 15;

  // Happiness correlation
  loyalty += (citizen.happiness - 50) / 10;

  // Wealth effects
  if (citizen.wealth > 200) loyalty += 10;
  if (citizen.wealth < 10) loyalty -= 10;

  return Math.max(0, Math.min(100, loyalty));
}

export function shouldProgressToNextLevel(kingdom: Kingdom, buildings: Building[]): ProgressionLevel | null {
  const levels: Array<keyof typeof PROGRESSION_REQUIREMENTS> = ['village', 'town', 'city', 'province', 'kingdom', 'empire'];
  const currentIndex = levels.indexOf(kingdom.progression_level);

  if (currentIndex === -1 || currentIndex === levels.length - 1) return null;

  const nextLevel = levels[currentIndex + 1];
  const req = PROGRESSION_REQUIREMENTS[nextLevel];

  const totalBuildings = buildings.filter(b => b.is_active && b.construction_progress >= 100).length;

  if (kingdom.population >= req.population &&
      totalBuildings >= req.buildings &&
      kingdom.prestige >= req.prestige) {
    return nextLevel as ProgressionLevel;
  }

  return null;
}

// Citizen AI decision making
export async function citizenDecideAction(citizen: Citizen, kingdom: Kingdom): Promise<string> {
  const actions: string[] = [];

  // Work action
  if (citizen.age >= 16 && citizen.health > 30) {
    actions.push('work');
  }

  // Marriage consideration
  if (citizen.age >= 18 && citizen.age <= 45 && citizen.spouse_id === null) {
    actions.push('seek_marriage');
  }

  // Career advancement
  if (citizen.profession !== 'noble' && citizen.profession !== 'ruler') {
    if (citizen.personality_traits.includes('ambitious') && citizen.wealth > 100) {
      actions.push('seek_promotion');
    }
  }

  // Family considerations
  if (citizen.spouse_id && citizen.age >= 20 && citizen.age <= 40) {
    if (Math.random() > 0.7) actions.push('have_child');
  }

  // Negative behaviors based on traits
  if (citizen.personality_traits.includes('greedy') && citizen.loyalty < 30) {
    actions.push('embezzle');
  }
  if (citizen.personality_traits.includes('corrupt') && citizen.is_noble) {
    actions.push('accept_bribe');
  }
  if (citizen.loyalty < 20 && citizen.profession === 'soldier') {
    actions.push('desert');
  }

  if (actions.length === 0) return 'idle';
  return actions[Math.floor(Math.random() * actions.length)];
}

// World event generation
export function generateWorldEvent(kingdom: Kingdom): Partial<WorldEvent> {
  const eventTypes = [
    { type: 'plague', severity: 80, economic_impact: -20 },
    { type: 'drought', severity: 60, economic_impact: -15 },
    { type: 'trade_boom', severity: 30, economic_impact: 25 },
    { type: 'barbarian_invasion', severity: 90, economic_impact: -30 },
    { type: 'festival', severity: 20, economic_impact: 10 },
    { type: 'harvest', severity: 10, economic_impact: 15 },
    { type: 'famine', severity: 70, economic_impact: -25 },
  ];

  const event = eventTypes[Math.floor(Math.random() * eventTypes.length)];

  return {
    kingdom_id: kingdom.id,
    event_type: event.type as WorldEvent['event_type'],
    event_name: event.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    severity: event.severity,
    is_active: true,
    economic_impact: event.economic_impact,
  };
}

// Dark faction generation
export function generateDarkFaction(kingdom: Kingdom, citizens: Citizen[]): Partial<DarkFaction> {
  const factionTypes = ['bandits', 'pirates', 'secret_society', 'rebels', 'traitor_nobles'];
  const type = factionTypes[Math.floor(Math.random() * factionTypes.length)] as DarkFaction['faction_type'];

  const leader = citizens.find(c =>
    c.is_alive &&
    c.loyalty < 40 &&
    (type === 'traitor_nobles' ? c.is_noble : true)
  );

  const names: Record<string, string[]> = {
    bandits: ['The Shadow Band', 'Blackwood Raiders', 'Crimson Thieves'],
    pirates: ['Iron Sails', 'Blood Tide', 'Storm Reavers'],
    secret_society: ['The Hidden Hand', 'Shadow Council', 'Dark Conclave'],
    rebels: ['Freedom Fighters', 'Liberation Front', 'Peasant Uprising'],
    traitor_nobles: ['The False Crown', 'Silver Conspiracy', 'Noble Betrayal'],
  };

  return {
    kingdom_id: kingdom.id,
    faction_type: type,
    name: names[type]?.[Math.floor(Math.random() * 3)] || 'Unknown Faction',
    leader_id: leader?.id,
    member_count: Math.floor(Math.random() * 20) + 5,
    power: Math.floor(Math.random() * 30) + 10,
    is_active: true,
  };
}

// Crime generation
export function generateCrime(kingdom: Kingdom, citizens: Citizen[]): Partial<Crime> | null {
  const crimeTypes: Crime['crime_type'][] = ['theft', 'assault', 'fraud', 'smuggling'];

  const potentialCriminals = citizens.filter(c =>
    c.is_alive &&
    c.wealth < 30 &&
    c.loyalty < 50
  );

  if (potentialCriminals.length === 0) return null;

  const criminal = potentialCriminals[Math.floor(Math.random() * potentialCriminals.length)];
  const crimeType = crimeTypes[Math.floor(Math.random() * crimeTypes.length)];

  return {
    kingdom_id: kingdom.id,
    criminal_id: criminal.id,
    crime_type: crimeType,
    severity: Math.floor(Math.random() * 60) + 20,
    is_resolved: false,
    witness_count: Math.floor(Math.random() * 3),
    evidence_level: Math.floor(Math.random() * 30),
  };
}

// Military power calculation
export function calculateMilitaryPower(units: MilitaryUnit[], soldiers: Citizen[]): number {
  let power = 0;

  for (const unit of units) {
    const basePower = {
      legionnaire: 15,
      infantry: 10,
      archer: 12,
      cavalry: 18,
      royal_guard: 25,
      naval_fleet: 30,
      siege_engine: 20,
      scout: 5,
    };

    const unitPower = basePower[unit.unit_type] || 10;
    const moraleBonus = unit.morale / 100;
    const expBonus = 1 + unit.experience / 500;
    const equipBonus = 1 + (unit.equipment_level - 1) * 0.15;

    power += unit.count * unitPower * moraleBonus * expBonus * equipBonus;
  }

  // Commander bonuses
  for (const soldier of soldiers.filter(s => s.military_rank)) {
    if (soldier.personality_traits.includes('brave')) power += 2;
    if (soldier.personality_traits.includes('intelligent')) power += 3;
  }

  return Math.floor(power);
}

// Economy calculation
export function calculateKingdomIncome(
  citizens: Citizen[],
  buildings: Building[],
  resources: Resources,
  taxRate: number,
  civ: Civilization
): { gold: number; food: number; materials: number } {
  let goldIncome = 0;
  let foodIncome = 0;
  let materialsIncome = 0;

  // Building income
  for (const building of buildings) {
    if (!building.is_active || building.construction_progress < 100) continue;

    const production = calculateProduction(building, building.workers_assigned);
    goldIncome += production.gold || 0;
    foodIncome += production.food || 0;
    materialsIncome += (production.wood || 0) + (production.stone || 0) + (production.iron || 0);
  }

  // Tax income from citizens
  const workingPopulation = citizens.filter(c => c.is_alive && c.age >= 18).length;
  const avgWealth = citizens.reduce((sum, c) => sum + (c.is_alive ? c.wealth : 0), 0) / Math.max(1, workingPopulation);
  goldIncome += Math.floor(workingPopulation * avgWealth * (taxRate / 100));

  // Civilization bonuses
  if (civ === 'ottoman') {
    goldIncome *= 1 + (getCivilizationBonus(civ, 'economic_bonus') / 100);
  } else if (civ === 'desert') {
    goldIncome *= 1 + (getCivilizationBonus(civ, 'trade_bonus') / 100);
  }

  return { gold: Math.floor(goldIncome), food: Math.floor(foodIncome), materials: Math.floor(materialsIncome) };
}

// Update functions
export async function updateCitizenAge(citizen: Citizen, years: number = 1): Promise<Partial<Citizen>> {
  const updates: Partial<Citizen> = { age: citizen.age + years };

  // Health decline in old age
  if (citizen.age + years > 50) {
    updates.health = Math.max(0, citizen.health - Math.floor(Math.random() * 10));
  }
  if (citizen.age + years > 60) {
    updates.health = Math.max(0, citizen.health - Math.floor(Math.random() * 15));
  }

  // Death from old age
  if (citizen.age + years > 70) {
    const deathChance = ((citizen.age + years) - 70) / 30;
    if (Math.random() < deathChance || citizen.health <= 0) {
      updates.is_alive = false;
      updates.death_year = new Date().getFullYear();
    }
  }

  // Transition from child to adult
  if (citizen.profession === 'child' && citizen.age >= 16) {
    updates.profession = getProfessionForAge(citizen.age, citizen.is_noble);
  }

  return updates;
}

export function calculateStability(
  kingdom: Kingdom,
  citizens: Citizen[],
  factions: DarkFaction[]
): number {
  let stability = 60;

  // Average loyalty
  const aliveCitizens = citizens.filter(c => c.is_alive);
  const avgLoyalty = aliveCitizens.reduce((sum, c) => sum + c.loyalty, 0) / Math.max(1, aliveCitizens.length);
  stability += (avgLoyalty - 50) / 5;

  // Average happiness
  const avgHappiness = aliveCitizens.reduce((sum, c) => sum + c.happiness, 0) / Math.max(1, aliveCitizens.length);
  stability += (avgHappiness - 50) / 5;

  // Crime rate
  const criminals = aliveCitizens.filter(c => c.is_criminal).length;
  const crimeRate = criminals / Math.max(1, aliveCitizens.length) * 100;
  stability -= crimeRate / 2;

  // Dark faction threat
  const totalThreat = factions.filter(f => f.is_active).reduce((sum, f) => sum + f.threat_level, 0);
  stability -= totalThreat / 10;

  // Noble support
  const nobles = aliveCitizens.filter(c => c.is_noble);
  const nobleLoyalty = nobles.reduce((sum, c) => sum + c.loyalty, 0) / Math.max(1, nobles.length);
  stability += (nobleLoyalty - 50) / 10;

  return Math.max(0, Math.min(100, Math.floor(stability)));
}
