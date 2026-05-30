import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import type { BuildingType } from '@/types/game';
import { BUILDING_DEFINITIONS } from '@/constants/buildings';
import {
  Building2,
  Wheat,
  Coins,
  TreeDeciduous as Tree,
  Pickaxe,
  Shield,
  Swords,
  BookOpen,
  Crown,
  Lock,
  Plus,
  TrendingUp,
  Zap,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const BUILDING_CATEGORIES = [
  { key: 'economy', label: 'Economy', icon: Coins },
  { key: 'military', label: 'Military', icon: Swords },
  { key: 'research', label: 'Research', icon: BookOpen },
  { key: 'government', label: 'Government', icon: Crown },
];

const BUILDING_ICONS: Record<string, React.ComponentType<{ size: number; color: string }>> = {
  farm: Wheat,
  market: Coins,
  barn: Tree,
  barracks: Swords,
  fort: Shield,
  watch_tower: Shield,
  library: BookOpen,
  university: BookOpen,
  palace: Crown,
  temple: Crown,
  default: Building2,
};

export default function ConstructionScreen() {
  const { buildings, resources, kingdom, constructBuilding, upgradeBuilding } = useGame();
  const [selectedCategory, setSelectedCategory] = useState<string>('economy');
  const [showBuildMenu, setShowBuildMenu] = useState(false);

  const activeBuildings = useMemo(() => {
    return buildings.filter(b => b.is_active);
  }, [buildings]);

  const constructionStats = useMemo(() => {
    const totalProduction = {
      food: 0,
      gold: 0,
      wood: 0,
      stone: 0,
    };

    for (const building of activeBuildings) {
      totalProduction.food += building.level * 5;
      totalProduction.gold += building.level * 2;
    }

    return totalProduction;
  }, [activeBuildings]);

  const canAffordBuilding = (buildingType: BuildingType): boolean => {
    if (!resources) return false;
    const def = BUILDING_DEFINITIONS[buildingType];
    if (!def) return false;

    return (
      resources.gold >= def.baseCost.gold * 100 &&
      resources.wood >= def.baseCost.wood * 50 &&
      resources.stone >= def.baseCost.stone * 30
    );
  };

  const getCostForBuilding = (buildingType: BuildingType) => {
    const def = BUILDING_DEFINITIONS[buildingType];
    return {
      gold: (def?.baseCost.gold || 1) * 100,
      wood: (def?.baseCost.wood || 1) * 50,
      stone: (def?.baseCost.stone || 1) * 30,
    };
  };

  const handleBuild = (buildingType: BuildingType) => {
    if (canAffordBuilding(buildingType)) {
      constructBuilding(buildingType);
      setShowBuildMenu(false);
    }
  };

  const handleUpgrade = (buildingId: string) => {
    upgradeBuilding(buildingId);
  };

  const getBuildingIcon = (type: string) => {
    return BUILDING_ICONS[type] || BUILDING_ICONS.default;
  };

  const renderBuilding = ({ item, index }: { item: typeof buildings[0]; index: number }) => {
    const Icon = getBuildingIcon(item.building_type);
    const upgradeCost = {
      gold: 100 * item.level,
      wood: 50 * item.level,
      stone: 50 * item.level,
    };

    const canUpgrade = resources &&
      resources.gold >= upgradeCost.gold &&
      resources.wood >= upgradeCost.wood &&
      resources.stone >= upgradeCost.stone;

    return (
      <Animated.View entering={SlideInUp.delay(index * 50)}>
        <TouchableOpacity
          style={styles.buildingCard}
          onPress={() => canUpgrade && handleUpgrade(item.id)}
        >
          <LinearGradient
            colors={['#3d2a2e', '#2d1f24']}
            style={styles.buildingGradient}
          >
            <View style={styles.buildingHeader}>
              <View style={styles.buildingIconContainer}>
                <Icon size={32} color="#d4af37" />
              </View>
              <View style={styles.buildingInfo}>
                <Text style={styles.buildingName}>
                  {item.building_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Text>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>Level {item.level}</Text>
                </View>
              </View>
              <View style={styles.efficiencyBadge}>
                <Zap size={14} color="#4CAF50" />
                <Text style={styles.efficiencyText}>{item.efficiency}%</Text>
              </View>
            </View>

            <View style={styles.buildingProduction}>
              <View style={styles.productionItem}>
                <TrendingUp size={14} color="#4CAF50" />
                <Text style={styles.productionText}>+{item.level * 5} Production</Text>
              </View>
            </View>

            {canUpgrade && (
              <View style={styles.upgradeSection}>
                <Text style={styles.upgradeLabel}>Upgrade Cost:</Text>
                <View style={styles.costRow}>
                  <View style={styles.costItem}>
                    <Coins size={12} color="#ffd700" />
                    <Text style={styles.costText}>{upgradeCost.gold}</Text>
                  </View>
                  <View style={styles.costItem}>
                    <Tree size={12} color="#DEB887" />
                    <Text style={styles.costText}>{upgradeCost.wood}</Text>
                  </View>
                  <View style={styles.costItem}>
                    <Pickaxe size={12} color="#A9A9A9" />
                    <Text style={styles.costText}>{upgradeCost.stone}</Text>
                  </View>
                </View>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderAvailableBuilding = ({ item }: { item: { type: BuildingType; name: string; description: string } }) => {
    const canBuild = canAffordBuilding(item.type);
    const cost = getCostForBuilding(item.type);

    return (
      <TouchableOpacity
        style={[styles.availCard, !canBuild && styles.availCardDisabled]}
        onPress={() => handleBuild(item.type)}
        disabled={!canBuild}
      >
        <View style={styles.availHeader}>
          <Text style={styles.availName}>{item.name}</Text>
          {!canBuild && <Lock size={16} color="#8b7355" />}
        </View>
        <Text style={styles.availDesc}>{item.description}</Text>
        <View style={styles.availCosts}>
          <View style={styles.costItem}>
            <Coins size={12} color={canBuild ? '#ffd700' : '#8b7355'} />
            <Text style={[styles.costText, !canBuild && styles.costDisabled]}>{cost.gold}</Text>
          </View>
          <View style={styles.costItem}>
            <Tree size={12} color={canBuild ? '#DEB887' : '#8b7355'} />
            <Text style={[styles.costText, !canBuild && styles.costDisabled]}>{cost.wood}</Text>
          </View>
          <View style={styles.costItem}>
            <Pickaxe size={12} color={canBuild ? '#A9A9A9' : '#8b7355'} />
            <Text style={[styles.costText, !canBuild && styles.costDisabled]}>{cost.stone}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const availableBuildings = Object.entries(BUILDING_DEFINITIONS)
    .filter(([, def]) => def.category === selectedCategory)
    .map(([type, def]) => ({
      type: type as BuildingType,
      name: def.name,
      description: def.description,
    }))
    .filter(b => !activeBuildings.some(ab => ab.building_type === b.type));

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Stats Header */}
        <Animated.View entering={FadeIn} style={styles.statsHeader}>
          <View style={styles.statRow}>
            <Wheat size={18} color="#90EE90" />
            <Text style={styles.statValue}>+{constructionStats.food}</Text>
            <Text style={styles.statLabel}>Food/Day</Text>
          </View>
          <View style={styles.statRow}>
            <Coins size={18} color="#FFD700" />
            <Text style={styles.statValue}>+{constructionStats.gold}</Text>
            <Text style={styles.statLabel}>Gold/Day</Text>
          </View>
          <View style={styles.statRow}>
            <Building2 size={18} color="#d4af37" />
            <Text style={styles.statValue}>{activeBuildings.length}</Text>
            <Text style={styles.statLabel}>Buildings</Text>
          </View>
        </Animated.View>

        {/* Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContent}
        >
          {BUILDING_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.categoryTab,
                  selectedCategory === cat.key && styles.categoryTabActive,
                ]}
                onPress={() => {
                  setSelectedCategory(cat.key);
                  setShowBuildMenu(false);
                }}
              >
                <Icon size={18} color={selectedCategory === cat.key ? '#fff' : '#8b7355'} />
                <Text style={[
                  styles.categoryTabText,
                  selectedCategory === cat.key && styles.categoryTabTextActive,
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Active Buildings */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Buildings</Text>
          <TouchableOpacity
            style={styles.buildButton}
            onPress={() => setShowBuildMenu(!showBuildMenu)}
          >
            <Plus size={18} color="#d4af37" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={activeBuildings.filter(b => {
            const def = BUILDING_DEFINITIONS[b.building_type];
            return def?.category === selectedCategory || selectedCategory === 'all';
          })}
          renderItem={renderBuilding}
          keyExtractor={(item) => item.id}
          style={styles.buildingList}
          contentContainerStyle={styles.buildingListContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Build Menu Overlay */}
        {showBuildMenu && (
          <View style={styles.buildMenuOverlay}>
            <TouchableOpacity
              style={styles.menuCloseArea}
              onPress={() => setShowBuildMenu(false)}
            />
            <Animated.View entering={SlideInUp} style={styles.buildMenu}>
              <Text style={styles.menuTitle}>Available Constructions</Text>
              <FlatList
                data={availableBuildings}
                renderItem={renderAvailableBuilding}
                keyExtractor={(item) => item.type}
                style={styles.menuList}
                numColumns={2}
                columnWrapperStyle={styles.menuRow}
              />
            </Animated.View>
          </View>
        )}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1216',
  },
  gradient: {
    flex: 1,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderBottomWidth: 1,
    borderBottomColor: '#3d2a2e',
  },
  statRow: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },
  categoryScroll: {
    maxHeight: 50,
  },
  categoryContent: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row',
    paddingVertical: 8,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
    gap: 8,
  },
  categoryTabActive: {
    backgroundColor: '#d4af37',
    borderColor: '#d4af37',
  },
  categoryTabText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#8b7355',
  },
  categoryTabTextActive: {
    color: '#fff',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#d4af37',
  },
  buildButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  buildingList: {
    flex: 1,
  },
  buildingListContent: {
    padding: 16,
    paddingBottom: 100,
  },
  buildingCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  buildingGradient: {
    padding: 16,
  },
  buildingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  buildingIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  buildingInfo: {
    flex: 1,
  },
  buildingName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
  levelBadge: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  levelText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#d4af37',
  },
  efficiencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  efficiencyText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#4CAF50',
  },
  buildingProduction: {
    flexDirection: 'row',
    gap: 16,
  },
  productionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  productionText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#4CAF50',
  },
  upgradeSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
  },
  upgradeLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#8b7355',
    marginBottom: 8,
  },
  costRow: {
    flexDirection: 'row',
    gap: 16,
  },
  costItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  costText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  buildMenuOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  menuCloseArea: {
    flex: 1,
  },
  buildMenu: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#2d1f24',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '60%',
  },
  menuTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#d4af37',
    marginBottom: 16,
    textAlign: 'center',
  },
  menuList: {
    flex: 1,
  },
  menuRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  availCard: {
    flex: 0.48,
    backgroundColor: 'rgba(61, 42, 46, 0.6)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d4af37',
  },
  availCardDisabled: {
    borderColor: '#3d2a2e',
    opacity: 0.6,
  },
  availHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  availName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 14,
    color: '#fff',
  },
  availDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
    marginBottom: 8,
  },
  availCosts: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  costDisabled: {
    color: '#8b7355',
  },
});
