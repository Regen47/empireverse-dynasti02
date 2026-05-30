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
import type { MilitaryUnit } from '@/types/game';
import {
  Swords,
  Shield,
  Target,
  Heart,
  TrendingUp,
  Coins,
  Pickaxe,
  Users,
  Star,
  Skull,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const UNIT_DEFINITIONS = {
  infantry: {
    name: 'Infantry',
    description: 'Basic foot soldiers',
    cost: { gold: 20, iron: 5 },
    strength: 10,
    icon: Swords,
  },
  archer: {
    name: 'Archers',
    description: 'Ranged attackers',
    cost: { gold: 25, iron: 3 },
    strength: 12,
    icon: Target,
  },
  cavalry: {
    name: 'Cavalry',
    description: 'Mounted warriors',
    cost: { gold: 50, iron: 10 },
    strength: 18,
    icon: TrendingUp,
  },
  legionnaire: {
    name: 'Legionnaires',
    description: 'Elite Roman soldiers',
    cost: { gold: 40, iron: 8 },
    strength: 15,
    icon: Shield,
  },
  royal_guard: {
    name: 'Royal Guards',
    description: 'Elite protectors',
    cost: { gold: 100, iron: 15 },
    strength: 25,
    icon: Star,
  },
  naval_fleet: {
    name: 'Naval Fleet',
    description: 'Warships and sailors',
    cost: { gold: 150, iron: 20 },
    strength: 30,
    icon: Shield,
  },
  siege_engine: {
    name: 'Siege Engines',
    description: 'Catapults and rams',
    cost: { gold: 80, iron: 25 },
    strength: 20,
    icon: Shield,
  },
  scout: {
    name: 'Scouts',
    description: 'Reconnaissance units',
    cost: { gold: 15, iron: 2 },
    strength: 5,
    icon: Target,
  },
};

const RECRUIT_AMOUNTS = [1, 5, 10, 25];

export default function MilitaryScreen() {
  const { military, resources, kingdom, recruitMilitary, citizens } = useGame();
  const [selectedUnit, setSelectedUnit] = useState<keyof typeof UNIT_DEFINITIONS | null>(null);
  const [recruitAmount, setRecruitAmount] = useState(5);

  const militaryStats = useMemo(() => {
    const totalStrength = military.reduce((sum, unit) => {
      const def = UNIT_DEFINITIONS[unit.unit_type as keyof typeof UNIT_DEFINITIONS];
      return sum + (unit.count * (def?.strength || 1) * (unit.morale / 100));
    }, 0);

    const totalUnits = military.reduce((sum, unit) => sum + unit.count, 0);
    const avgMorale = military.length > 0
      ? military.reduce((sum, unit) => sum + unit.morale, 0) / military.length
      : 0;

    const soldiers = citizens.filter(c => c.is_alive && ['soldier', 'archer', 'cavalry'].includes(c.profession)).length;

    return {
      totalStrength: Math.floor(totalStrength),
      totalUnits,
      avgMorale: Math.floor(avgMorale),
      soldiers,
    };
  }, [military, citizens]);

  const canAfford = (unitType: keyof typeof UNIT_DEFINITIONS, amount: number = 1) => {
    if (!resources) return false;
    const def = UNIT_DEFINITIONS[unitType];
    return (
      resources.gold >= (def?.cost.gold || 0) * amount &&
      resources.iron >= (def?.cost.iron || 0) * amount
    );
  };

  const handleRecruit = () => {
    if (selectedUnit) {
      recruitMilitary(selectedUnit, recruitAmount);
      setSelectedUnit(null);
    }
  };

  const renderUnit = ({ item, index }: { item: MilitaryUnit; index: number }) => {
    const def = UNIT_DEFINITIONS[item.unit_type as keyof typeof UNIT_DEFINITIONS];
    const Icon = def?.icon || Swords;

    return (
      <Animated.View entering={SlideInRight.delay(index * 50)}>
        <View style={styles.unitCard}>
          <LinearGradient
            colors={['#3d2a2e', '#2d1f24']}
            style={styles.unitGradient}
          >
            <View style={styles.unitHeader}>
              <View style={styles.unitIconContainer}>
                <Icon size={28} color="#d4af37" />
              </View>
              <View style={styles.unitInfo}>
                <Text style={styles.unitName}>{def?.name || item.unit_type}</Text>
                <Text style={styles.unitCount}>Count: {item.count}</Text>
              </View>
            </View>

            <View style={styles.unitStats}>
              <View style={styles.unitStat}>
                <TrendingUp size={14} color="#4CAF50" />
                <Text style={styles.unitStatValue}>{item.experience}</Text>
                <Text style={styles.unitStatLabel}>EXP</Text>
              </View>
              <View style={styles.unitStat}>
                <Heart size={14} color="#ff6b6b" />
                <Text style={styles.unitStatValue}>{item.morale}%</Text>
                <Text style={styles.unitStatLabel}>Morale</Text>
              </View>
              <View style={styles.unitStat}>
                <Shield size={14} color="#ffd700" />
                <Text style={styles.unitStatValue}>{item.equipment_level}</Text>
                <Text style={styles.unitStatLabel}>Equip</Text>
              </View>
            </View>

            <View style={styles.strengthBar}>
              <View style={styles.strengthLabel}>
                <Text style={styles.strengthText}>
                  Strength: {Math.floor((def?.strength || 1) * item.count * (item.morale / 100))}
                </Text>
              </View>
              <View style={styles.strengthProgress}>
                <View
                  style={[
                    styles.strengthFill,
                    { width: `${Math.min(100, item.morale)}%` },
                  ]}
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Animated.View>
    );
  };

  const renderRecruitOption = ({ item }: { item: keyof typeof UNIT_DEFINITIONS }) => {
    const def = UNIT_DEFINITIONS[item];
    const Icon = def.icon;
    const isSelected = selectedUnit === item;
    const affordable = canAfford(item, recruitAmount);
    const totalCost = {
      gold: def.cost.gold * recruitAmount,
      iron: def.cost.iron * recruitAmount,
    };

    return (
      <TouchableOpacity
        style={[styles.recruitCard, isSelected && styles.recruitCardSelected]}
        onPress={() => setSelectedUnit(item)}
        disabled={!affordable}
      >
        <View style={styles.recruitCardContent}>
          <Icon size={24} color={affordable ? '#d4af37' : '#8b7355'} />
          <View style={styles.recruitInfo}>
            <Text style={[styles.recruitName, !affordable && styles.recruitDisabled]}>
              {def.name}
            </Text>
            <Text style={styles.recruitDesc}>{def.description}</Text>
            <View style={styles.recruitCosts}>
              <View style={styles.costItem}>
                <Coins size={12} color={affordable ? '#ffd700' : '#8b7355'} />
                <Text style={[styles.costText, !affordable && styles.costDisabled]}>
                  {totalCost.gold}
                </Text>
              </View>
              <View style={styles.costItem}>
                <Pickaxe size={12} color={affordable ? '#708090' : '#8b7355'} />
                <Text style={[styles.costText, !affordable && styles.costDisabled]}>
                  {totalCost.iron}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.strengthBadge}>
            <Text style={styles.strengthBadgeText}>{def.strength}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Military Overview */}
        <Animated.View entering={FadeIn} style={styles.overviewCard}>
          <LinearGradient
            colors={['#4a3a3e', '#3d2a2e']}
            style={styles.overviewGradient}
          >
            <View style={styles.overviewHeader}>
              <Swords size={32} color="#d4af37" />
              <Text style={styles.overviewTitle}>Military Power</Text>
            </View>
            <View style={styles.overviewStats}>
              <View style={styles.overviewStat}>
                <Text style={styles.overviewValue}>{militaryStats.totalStrength}</Text>
                <Text style={styles.overviewLabel}>Total Strength</Text>
              </View>
              <View style={styles.overviewStat}>
                <Text style={styles.overviewValue}>{militaryStats.totalUnits}</Text>
                <Text style={styles.overviewLabel}>Active Units</Text>
              </View>
              <View style={styles.overviewStat}>
                <Text style={styles.overviewValue}>{militaryStats.avgMorale}%</Text>
                <Text style={styles.overviewLabel}>Avg Morale</Text>
              </View>
              <View style={styles.overviewStat}>
                <Text style={styles.overviewValue}>{militaryStats.soldiers}</Text>
                <Text style={styles.overviewLabel}>Citizen Soldiers</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Current Military */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Army</Text>
          <FlatList
            data={military}
            renderItem={renderUnit}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.unitList}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Shield size={48} color="#3d2a2e" />
                <Text style={styles.emptyText}>No military units yet</Text>
                <Text style={styles.emptySubtext}>Recruit soldiers to defend your kingdom</Text>
              </View>
            }
          />
        </View>

        {/* Recruiting Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recruitment</Text>

          {/* Amount Selection */}
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Amount:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.amountOptions}>
                {RECRUIT_AMOUNTS.map((amount) => (
                  <TouchableOpacity
                    key={amount}
                    style={[
                      styles.amountChip,
                      recruitAmount === amount && styles.amountChipActive,
                    ]}
                    onPress={() => setRecruitAmount(amount)}
                  >
                    <Text style={[
                      styles.amountChipText,
                      recruitAmount === amount && styles.amountChipTextActive,
                    ]}>
                      {amount}x
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Unit Options */}
          <FlatList
            data={Object.keys(UNIT_DEFINITIONS) as Array<keyof typeof UNIT_DEFINITIONS>}
            renderItem={renderRecruitOption}
            keyExtractor={(item) => item}
            scrollEnabled={false}
            numColumns={2}
            columnWrapperStyle={styles.recruitRow}
          />

          {/* Recruit Button */}
          {selectedUnit && (
            <TouchableOpacity style={styles.recruitButton} onPress={handleRecruit}>
              <LinearGradient
                colors={['#d4af37', '#b8860b']}
                style={styles.recruitGradient}
              >
                <Users size={18} color="#fff" />
                <Text style={styles.recruitButtonText}>Recruit {recruitAmount} Units</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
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
  overviewCard: {
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  overviewGradient: {
    padding: 20,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  overviewTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 22,
    color: '#fff',
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
    gap: 4,
  },
  overviewValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 24,
    color: '#d4af37',
  },
  overviewLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#d4af37',
    marginBottom: 16,
  },
  unitList: {
    gap: 12,
  },
  unitCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  unitGradient: {
    padding: 16,
  },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  unitIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  unitInfo: {
    flex: 1,
  },
  unitName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  unitCount: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#8b7355',
    marginTop: 2,
  },
  unitStats: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 12,
  },
  unitStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unitStatValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  unitStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },
  strengthBar: {
    marginTop: 4,
  },
  strengthLabel: {
    marginBottom: 6,
  },
  strengthText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#4CAF50',
  },
  strengthProgress: {
    height: 4,
    backgroundColor: '#3d2a2e',
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontFamily: 'Cinzel-Regular',
    fontSize: 16,
    color: '#fff',
  },
  emptySubtext: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  amountLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#8b7355',
  },
  amountOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  amountChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  amountChipActive: {
    backgroundColor: '#d4af37',
    borderColor: '#d4af37',
  },
  amountChipText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#8b7355',
  },
  amountChipTextActive: {
    color: '#fff',
  },
  recruitRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  recruitCard: {
    flex: 0.48,
    backgroundColor: 'rgba(61, 42, 46, 0.5)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  recruitCardSelected: {
    borderColor: '#d4af37',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
  },
  recruitCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recruitInfo: {
    flex: 1,
    marginLeft: 10,
  },
  recruitName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 14,
    color: '#fff',
  },
  recruitDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
    marginTop: 2,
  },
  recruitCosts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  costItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  costText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#fff',
  },
  costDisabled: {
    color: '#8b7355',
  },
  recruitDisabled: {
    color: '#8b7355',
  },
  strengthBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  strengthBadgeText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 11,
    color: '#4CAF50',
  },
  recruitButton: {
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  recruitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  recruitButtonText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
});
