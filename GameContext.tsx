import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { GameState, Player, Kingdom, Resources, Citizen, Building, MilitaryUnit, Technology, Dynasty, Law, Diplomacy, WorldEvent, DarkFaction, Crime, IntelligenceOperation, GameSettings, Civilization } from '../types/game';
import { generateName, generateAge, generateTraits, getProfessionForAge } from '../lib/game-engine';

interface GameContextType extends GameState {
  initializeGame: (name: string, civ: Civilization) => Promise<void>;
  refreshGameData: () => Promise<void>;
  updateKingdom: (updates: Partial<Kingdom>) => Promise<void>;
  updateTaxRate: (rate: number) => Promise<void>;
  recruitCitizen: (profession?: string) => Promise<void>;
  constructBuilding: (buildingType: string) => Promise<void>;
  upgradeBuilding: (buildingId: string) => Promise<void>;
  recruitMilitary: (unitType: string, count: number) => Promise<void>;
  researchTechnology: (branch: string, techName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const initialGameState: GameState = {
  player: null,
  kingdom: null,
  resources: null,
  citizens: [],
  buildings: [],
  military: [],
  technologies: [],
  dynasty: null,
  laws: [],
  diplomacy: [],
  worldEvents: [],
  darkFactions: [],
  crimes: [],
  intelligence: [],
  settings: null,
  isLoading: true,
  error: null,
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(initialGameState);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const fetchGameData = useCallback(async (playerId: string) => {
    try {
      const [kingdomRes, resourcesRes, citizensRes, buildingsRes, militaryRes, techRes, dynastyRes, lawsRes, diplomacyRes, eventsRes, factionsRes, crimesRes, intelRes, settingsRes] = await Promise.all([
        supabase.from('kingdoms').select('*').eq('player_id', playerId).maybeSingle(),
        supabase.from('resources').select('*').eq('kingdom_id', state.kingdom?.id).maybeSingle() || { data: null },
        supabase.from('citizens').select('*').eq('kingdom_id', state.kingdom?.id),
        supabase.from('buildings').select('*').eq('kingdom_id', state.kingdom?.id),
        supabase.from('military_units').select('*').eq('kingdom_id', state.kingdom?.id),
        supabase.from('technologies').select('*').eq('kingdom_id', state.kingdom?.id),
        supabase.from('dynasties').select('*').eq('kingdom_id', state.kingdom?.id).maybeSingle(),
        supabase.from('laws').select('*').eq('kingdom_id', state.kingdom?.id),
        supabase.from('diplomacy').select('*').eq('kingdom_id', state.kingdom?.id),
        supabase.from('world_events').select('*').eq('kingdom_id', state.kingdom?.id).eq('is_active', true),
        supabase.from('dark_factions').select('*').eq('kingdom_id', state.kingdom?.id).eq('is_active', true),
        supabase.from('crimes').select('*').eq('kingdom_id', state.kingdom?.id).eq('is_resolved', false),
        supabase.from('intelligence_operations').select('*').eq('kingdom_id', state.kingdom?.id).eq('is_active', true),
        supabase.from('game_settings').select('*').eq('player_id', playerId).maybeSingle(),
      ]);

      // If kingdom exists, fetch kingdom-specific data
      if (kingdomRes.data && !state.kingdom) {
        const kid = kingdomRes.data.id;
        const [res, cit, bld, mil, tec, dyn, law, dip, evt, fac, cri, intl] = await Promise.all([
          supabase.from('resources').select('*').eq('kingdom_id', kid).maybeSingle(),
          supabase.from('citizens').select('*').eq('kingdom_id', kid),
          supabase.from('buildings').select('*').eq('kingdom_id', kid),
          supabase.from('military_units').select('*').eq('kingdom_id', kid),
          supabase.from('technologies').select('*').eq('kingdom_id', kid),
          supabase.from('dynasties').select('*').eq('kingdom_id', kid).maybeSingle(),
          supabase.from('laws').select('*').eq('kingdom_id', kid),
          supabase.from('diplomacy').select('*').eq('kingdom_id', kid),
          supabase.from('world_events').select('*').eq('kingdom_id', kid).eq('is_active', true),
          supabase.from('dark_factions').select('*').eq('kingdom_id', kid).eq('is_active', true),
          supabase.from('crimes').select('*').eq('kingdom_id', kid).eq('is_resolved', false),
          supabase.from('intelligence_operations').select('*').eq('kingdom_id', kid).eq('is_active', true),
        ]);

        return {
          kingdom: kingdomRes.data as Kingdom,
          resources: res.data as Resources,
          citizens: (cit.data || []) as Citizen[],
          buildings: (bld.data || []) as Building[],
          military: (mil.data || []) as MilitaryUnit[],
          technologies: (tec.data || []) as Technology[],
          dynasty: dyn.data as Dynasty,
          laws: (law.data || []) as Law[],
          diplomacy: (dip.data || []) as Diplomacy[],
          worldEvents: (evt.data || []) as WorldEvent[],
          darkFactions: (fac.data || []) as DarkFaction[],
          crimes: (cri.data || []) as Crime[],
          intelligence: (intl.data || []) as IntelligenceOperation[],
        };
      }

      return {
        kingdom: kingdomRes.data as Kingdom,
        resources: (resourcesRes.data || state.resources) as Resources,
        citizens: (citizensRes.data || state.citizens) as Citizen[],
        buildings: (buildingsRes.data || state.buildings) as Building[],
        military: (militaryRes.data || state.military) as MilitaryUnit[],
        technologies: (techRes.data || state.technologies) as Technology[],
        dynasty: dynastyRes.data as Dynasty,
        laws: (lawsRes.data || state.laws) as Law[],
        diplomacy: (diplomacyRes.data || state.diplomacy) as Diplomacy[],
        worldEvents: (eventsRes.data || state.worldEvents) as WorldEvent[],
        darkFactions: (factionsRes.data || state.darkFactions) as DarkFaction[],
        crimes: (crimesRes.data || state.crimes) as Crime[],
        intelligence: (intelRes.data || state.intelligence) as IntelligenceOperation[],
        settings: settingsRes.data as GameSettings,
      };
    } catch (error) {
      console.error('Error fetching game data:', error);
      return null;
    }
  }, [state.kingdom]);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: player } = await supabase
          .from('players')
          .select('*')
          .eq('user_id', session.user.id)
          .maybeSingle();

        if (player) {
          setState(prev => ({
            ...prev,
            player: player as Player,
            isLoading: true,
          }));
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setState(initialGameState);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch game data when player changes
  useEffect(() => {
    if (state.player && !state.kingdom) {
      refreshGameData();
    }
  }, [state.player]);

  const refreshGameData = useCallback(async () => {
    if (!state.player) return;

    const data = await fetchGameData(state.player.id);
    if (data) {
      setState(prev => ({
        ...prev,
        ...data,
        isLoading: false,
      }));
    }
  }, [state.player, fetchGameData]);

  // Game loop for autonomous simulation
  useEffect(() => {
    if (!state.kingdom) return;

    const runGameLoop = () => {
      // Simulate citizen actions every 30 seconds
      simulateCitizens();
    };

    // Initial run
    runGameLoop();

    // Set up interval (runs every 30 seconds in real-time = 1 game day)
    gameLoopRef.current = setInterval(runGameLoop, 30000);

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [state.kingdom]);

  const simulateCitizens = async () => {
    if (!state.kingdom) return;

    // Update citizen wealth based on profession
    const updates: Partial<Citizen>[] = [];

    for (const citizen of state.citizens.filter(c => c.is_alive)) {
      const income = Math.floor(Math.random() * 10) + 5;
      const expenses = Math.floor(Math.random() * 3) + 2;

      updates.push({
        wealth: Math.max(0, citizen.wealth + income - expenses),
        happiness: Math.floor(Math.random() * 20) + 40 + state.kingdom.happiness - 20,
      });
    }

    // Batch update (update random sample for performance)
    if (updates.length > 0 && state.citizens.length > 0) {
      const sample = state.citizens
        .filter(c => c.is_alive)
        .slice(0, 10);

      for (const citizen of sample) {
        await supabase
          .from('citizens')
          .update({
            wealth: Math.max(0, citizen.wealth + Math.floor(Math.random() * 15 - 5)),
            happiness: Math.min(100, Math.max(0, citizen.happiness +(Math.floor(Math.random() * 10) -5))),
          })
          .eq('id', citizen.id);
      }
    }

    // Update resources
    if (state.resources) {
      const foodProduction = state.buildings
        .filter(b => b.building_type === 'farm' && b.is_active)
        .reduce((sum, b) => sum + 10 * b.level, 0);

      const goldProduction = state.citizens.filter(c => c.is_alive).length * state.kingdom.tax_rate / 10;

      await supabase
        .from('resources')
        .update({
          food: state.resources.food + foodProduction - state.kingdom.population,
          gold: state.resources.gold + Math.floor(goldProduction),
        })
        .eq('id', state.resources.id);
    }

    // Update kingdom treasury
    if (state.resources) {
      await supabase
        .from('kingdoms')
        .update({
          treasury_gold: state.kingdom.treasury_gold + Math.floor(state.citizens.filter(c => c.is_alive).length * state.kingdom.tax_rate / 5),
        })
        .eq('id', state.kingdom.id);
    }
  };

  const initializeGame = async (name: string, civ: Civilization) => {
    try {
      // Create anonymous auth user or get existing
      const { data: { session } } = await supabase.auth.getSession();
      let userId = session?.user?.id;

      if (!userId) {
        const { data: authData, error: authError } = await supabase.auth.signInAnonymously();
        if (authError) throw authError;
        userId = authData.user?.id;
      }

      if (!userId) throw new Error('Failed to create user');

      // Create player
      const { data: player, error: playerError } = await supabase
        .from('players')
        .insert({
          user_id: userId,
          display_name: name,
          civilization: civ,
        })
        .select()
        .single();

      if (playerError) throw playerError;

      // Generate dynasty name from player name
      const dynastyName = `House of ${name.split(' ').pop()}`;
      const kingdomName = `${name}'s Kingdom`;

      // Create kingdom
      const { data: kingdom, error: kingdomError } = await supabase
        .from('kingdoms')
        .insert({
          player_id: player.id,
          name: kingdomName,
          population: 10,
          prestige: 50,
        })
        .select()
        .single();

      if (kingdomError) throw kingdomError;

      // Create resources
      await supabase.from('resources').insert({
        kingdom_id: kingdom.id,
        food: 200,
        wood: 100,
        stone: 50,
        iron: 30,
        gold: 500,
      });

      // Create initial ruler
      const { data: ruler, error: rulerError } = await supabase
        .from('citizens')
        .insert({
          kingdom_id: kingdom.id,
          name: name,
          age: 35,
          gender: 'male',
          profession: 'ruler',
          wealth: 100,
          loyalty: 100,
          happiness: 80,
          health: 100,
          is_alive: true,
          personality_traits: generateTraits(3),
          is_noble: true,
          birth_year: new Date().getFullYear() - 35,
        })
        .select()
        .maybeSingle();

      if (rulerError) throw rulerError;

      // Create initial heir
      await supabase.from('citizens').insert({
        kingdom_id: kingdom.id,
        name: generateName('male'),
        age: 16,
        gender: 'male',
        profession: 'heir',
        wealth: 50,
        loyalty: 90,
        happiness: 70,
        health: 100,
        is_alive: true,
        personality_traits: generateTraits(2),
        is_noble: true,
        father_id: ruler?.id,
        birth_year: new Date().getFullYear() - 16,
      });

      // Create initial citizens
      const initialCitizens = [];
      for (let i = 0; i < 9; i++) {
        const gender = Math.random() > 0.5 ? 'male' : 'female';
        const age = generateAge(18, 50);
        initialCitizens.push({
          kingdom_id: kingdom.id,
          name: generateName(gender),
          age,
          gender,
          profession: getProfessionForAge(age, false),
          wealth: Math.floor(Math.random() * 30) + 10,
          loyalty: 60 + Math.floor(Math.random() * 30),
          happiness: 50 + Math.floor(Math.random() * 30),
          health: 80 + Math.floor(Math.random() * 20),
          is_alive: true,
          personality_traits: generateTraits(2),
          birth_year: new Date().getFullYear() - age,
        });
      }

      await supabase.from('citizens').insert(initialCitizens);

      // Create initial buildings
      await supabase.from('buildings').insert([
        { kingdom_id: kingdom.id, building_type: 'farm', level: 1, is_active: true },
        { kingdom_id: kingdom.id, building_type: 'market', level: 1, is_active: true },
        { kingdom_id: kingdom.id, building_type: 'barracks', level: 1, is_active: true },
      ]);

      // Create dynasty
      await supabase.from('dynasties').insert({
        kingdom_id: kingdom.id,
        name: dynastyName,
        founder_id: ruler?.id,
        current_ruler_id: ruler?.id,
        dynasty_prestige: 100,
      });

      // Create initial military
      await supabase.from('military_units').insert([
        { kingdom_id: kingdom.id, unit_type: 'infantry', count: 10, morale: 80 },
        { kingdom_id: kingdom.id, unit_type: 'archer', count: 5, morale: 75 },
      ]);

      // Create game settings
      await supabase.from('game_settings').insert({
        player_id: player.id,
      });

      // Update state
      setState({
        player: player as Player,
        kingdom: kingdom as Kingdom,
        resources: {
          id: '',
          kingdom_id: kingdom.id,
          food: 200,
          wood: 100,
          stone: 50,
          iron: 30,
          gold: 500,
          production_food: 10,
          production_wood: 0,
          production_stone: 0,
          production_iron: 0,
          production_gold: 50,
          storage_capacity: 1000,
          updated_at: new Date().toISOString(),
        },
        citizens: [],
        buildings: [],
        military: [],
        technologies: [],
        dynasty: null,
        laws: [],
        diplomacy: [],
        worldEvents: [],
        darkFactions: [],
        crimes: [],
        intelligence: [],
        settings: null,
        isLoading: false,
        error: null,
      });

    } catch (error) {
      console.error('Error initializing game:', error);
      setState(prev => ({ ...prev, error: 'Failed to initialize game' }));
    }
  };

  const updateKingdom = async (updates: Partial<Kingdom>) => {
    if (!state.kingdom) return;

    const { error } = await supabase
      .from('kingdoms')
      .update(updates)
      .eq('id', state.kingdom.id);

    if (!error) {
      setState(prev => ({
        ...prev,
        kingdom: prev.kingdom ? { ...prev.kingdom, ...updates } : null,
      }));
    }
  };

  const updateTaxRate = async (rate: number) => {
    await updateKingdom({ tax_rate: Math.max(0, Math.min(50, rate)) });
  };

  const recruitCitizen = async (profession?: string) => {
    if (!state.kingdom || !state.resources) return;

    const cost = 50;
    if (state.resources.gold < cost) return;

    const gender = Math.random() > 0.5 ? 'male' : 'female';
    const age = generateAge(18, 35);
    const prof = profession || getProfessionForAge(age, false);

    const { data: citizen } = await supabase
      .from('citizens')
      .insert({
        kingdom_id: state.kingdom.id,
        name: generateName(gender),
        age,
        gender,
        profession: prof,
        wealth: 20,
        loyalty: 70,
        happiness: 60,
        health: 100,
        is_alive: true,
        personality_traits: generateTraits(2),
        birth_year: new Date().getFullYear() - age,
      })
      .select()
      .maybeSingle();

    if (citizen) {
      await supabase
        .from('kingdoms')
        .update({ population: state.kingdom.population + 1 })
        .eq('id', state.kingdom.id);

      await supabase
        .from('resources')
        .update({ gold: state.resources.gold - cost })
        .eq('id', state.resources.id);

      await refreshGameData();
    }
  };

  const constructBuilding = async (buildingType: string) => {
    if (!state.kingdom || !state.resources) return;

    const buildingCosts: Record<string, { gold: number; wood: number; stone: number }> = {
      farm: { gold: 100, wood: 50, stone: 20 },
      market: { gold: 200, wood: 80, stone: 60 },
      barracks: { gold: 300, wood: 100, stone: 100 },
      library: { gold: 400, wood: 60, stone: 120 },
      palace: { gold: 1000, wood: 200, stone: 300 },
    };

    const cost = buildingCosts[buildingType] || { gold: 100, wood: 50, stone: 30 };

    if (state.resources.gold < cost.gold || state.resources.wood < cost.wood || state.resources.stone < cost.stone) {
      setState(prev => ({ ...prev, error: 'Not enough resources' }));
      return;
    }

    const { data: building } = await supabase
      .from('buildings')
      .insert({
        kingdom_id: state.kingdom.id,
        building_type: buildingType,
        level: 1,
        is_active: true,
        construction_progress: 100,
      })
      .select()
      .maybeSingle();

    if (building) {
      await supabase
        .from('resources')
        .update({
          gold: state.resources.gold - cost.gold,
          wood: state.resources.wood - cost.wood,
          stone: state.resources.stone - cost.stone,
        })
        .eq('id', state.resources.id);

      await refreshGameData();
    }
  };

  const upgradeBuilding = async (buildingId: string) => {
    if (!state.resources) return;

    const building = state.buildings.find(b => b.id === buildingId);
    if (!building) return;

    const upgradeCost = {
      gold: 100 * building.level,
      wood: 50 * building.level,
      stone: 50 * building.level,
    };

    if (state.resources.gold < upgradeCost.gold || state.resources.wood < upgradeCost.wood || state.resources.stone < upgradeCost.stone) {
      return;
    }

    await supabase
      .from('buildings')
      .update({ level: building.level + 1 })
      .eq('id', buildingId);

    await supabase
      .from('resources')
      .update({
        gold: state.resources.gold - upgradeCost.gold,
        wood: state.resources.wood - upgradeCost.wood,
        stone: state.resources.stone - upgradeCost.stone,
      })
      .eq('id', state.resources.id);

    await refreshGameData();
  };

  const recruitMilitary = async (unitType: string, count: number) => {
    if (!state.kingdom || !state.resources) return;

    const unitCosts: Record<string, { gold: number; iron: number }> = {
      infantry: { gold: 20, iron: 5 },
      archer: { gold: 25, iron: 3 },
      cavalry: { gold: 50, iron: 10 },
      legionnaire: { gold: 40, iron: 8 },
      royal_guard: { gold: 100, iron: 15 },
    };

    const cost = unitCosts[unitType] || { gold: 20, iron: 5 };
    const totalCost = {
      gold: cost.gold * count,
      iron: cost.iron * count,
    };

    if (state.resources.gold < totalCost.gold || state.resources.iron < totalCost.iron) {
      return;
    }

    const existingUnit = state.military.find(u => u.unit_type === unitType);

    if (existingUnit) {
      await supabase
        .from('military_units')
        .update({ count: existingUnit.count + count })
        .eq('id', existingUnit.id);
    } else {
      await supabase.from('military_units').insert({
        kingdom_id: state.kingdom.id,
        unit_type: unitType,
        count,
        morale: 80,
      });
    }

    await supabase
      .from('resources')
      .update({
        gold: state.resources.gold - totalCost.gold,
        iron: state.resources.iron - totalCost.iron,
      })
      .eq('id', state.resources.id);

    await refreshGameData();
  };

  const researchTechnology = async (_branch: string, _techName: string) => {
    // Technology research logic
    await refreshGameData();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setState(initialGameState);
  };

  return (
    <GameContext.Provider
      value={{
        ...state,
        initializeGame,
        refreshGameData,
        updateKingdom,
        updateTaxRate,
        recruitCitizen,
        constructBuilding,
        upgradeBuilding,
        recruitMilitary,
        researchTechnology,
        signOut,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
