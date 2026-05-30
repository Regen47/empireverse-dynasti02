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
import type { TechBranch } from '@/types/game';
import { TECH_TREE } from '@/constants/technologies';
import {
  ScrollText,
  BookOpen,
  FlaskConical,
  Ship,
  Shield,
  Coins,
  Beaker,
  CheckCircle,
  Lock,
  Star,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const BRANCH_ICONS: Record<TechBranch, React.ComponentType<{ size: number; color: string }>> = {
  agriculture: BookOpen,
  military: Shield,
  economy: Coins,
  administration: ScrollText,
  maritime: Ship,
  engineering: FlaskConical,
};

const BRANCH_COLORS: Record<TechBranch, string> = {
  agriculture: '#4CAF50',
  military: '#f44336',
  economy: '#FFD700',
  administration: '#9C27B0',
  maritime: '#00BCD4',
  engineering: '#607D8B',
};

export default function TechnologyScreen() {
  const { technologies, kingdom, resources, researchTechnology } = useGame();
  const [selectedBranch, setSelectedBranch] = useState<TechBranch>('agriculture');

  const techStats = useMemo(() => {
    const totalResearched = technologies.filter(t => t.tech_level > 0).length;
    const maxLevelTech = technologies.filter(t => t.is_maxed).length;
    const totalResearchPower = technologies.reduce((sum, t) => sum + t.tech_level * 100, 0);

    return { totalResearched, maxLevelTech, totalResearchPower };
  }, [technologies]);

  const branchTechs = useMemo(() => {
    return TECH_TREE[selectedBranch] || [];
  }, [selectedBranch]);

  const getTechProgress = (techName: string) => {
    return technologies.find(t => t.tech_branch === selectedBranch && t.tech_name === techName);
  };

  const handleResearch = (techName: string, cost: number) => {
    if (resources && resources.gold >= cost) {
      researchTechnology(selectedBranch, techName);
    }
  };

  const renderTechItem = ({ item, index }: { item: typeof TECH_TREE.agriculture[0]; index: number }) => {
    const progress = getTechProgress(item.name);
    const currentLevel = progress?.tech_level || 0;
    const isUnlocked = index === 0 || getTechProgress(branchTechs[index - 1]?.name)?.tech_level >= 1;
    const isMaxed = currentLevel >= item.maxLevel;
    const canAfford = resources && resources.gold >= item.cost * (currentLevel + 1);

    return (
      <Animated.View entering={SlideInRight.delay(index * 50)}>
        <TouchableOpacity
          style={[
            styles.techCard,
            !isUnlocked && styles.techCardLocked,
            isMaxed && styles.techCardComplete,
          ]}
          onPress={() => isUnlocked && !isMaxed && handleResearch(item.name, item.cost)}
          disabled={!isUnlocked || isMaxed}
        >
          <LinearGradient
            colors={isMaxed ? ['#4CAF50', '#388E3C'] : ['#3d2a2e', '#2d1f24']}
            style={styles.techGradient}
          >
            <View style={styles.techHeader}>
              <View style={styles.techLeft}>
                <View style={[
                  styles.techIcon,
                  { backgroundColor: isUnlocked ? BRANCH_COLORS[selectedBranch] + '30' : '#3d2a2e' },
                ]}>
                  <BookOpen size={20} color={isUnlocked ? BRANCH_COLORS[selectedBranch] : '#8b7355'} />
                </View>
                <View style={styles.techInfo}>
                  <Text style={[styles.techName, !isUnlocked && styles.techNameLocked]}>
                    {item.name}
                  </Text>
                  <Text style={styles.techDesc}>{item.description}</Text>
                </View>
              </View>
              {!isUnlocked ? (
                <Lock size={20} color="#8b7355" />
              ) : isMaxed ? (
                <View style={styles.maxedBadge}>
                  <CheckCircle size={16} color="#4CAF50" />
                  <Text style={styles.maxedText}>MAX</Text>
                </View>
              ) : (
                <View style={styles.levelBadge}>
                  <Star size={12} color="#ffd700" />
                  <Text style={styles.levelText}>Lvl {currentLevel}/{item.maxLevel}</Text>
                </View>
              )}
            </View>

            {/* Effects */}
            <View style={styles.effectsRow}>
              {Object.entries(item.effects).map(([key, value]) => (
                <View key={key} style={styles.effectBadge}>
                  <Text style={styles.effectText}>+{value}% {key.replace('_', ' ')}</Text>
                </View>
              ))}
            </View>

            {/* Research Cost */}
            {isUnlocked && !isMaxed && (
              <View style={styles.researchSection}>
                <View style={styles.costRow}>
                  <Coins size={14} color={canAfford ? '#ffd700' : '#8b7355'} />
                  <Text style={[styles.costText, !canAfford && styles.costDisabled]}>
                    {item.cost * (currentLevel + 1)} Gold
                  </Text>
                </View>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Tech Overview */}
        <Animated.View entering={FadeIn} style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <Beaker size={28} color="#d4af37" />
            <Text style={styles.overviewTitle}>Research Progress</Text>
          </View>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewValue}>{techStats.totalResearched}</Text>
              <Text style={styles.overviewLabel}>Technologies</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewValue}>{techStats.maxLevelTech}</Text>
              <Text style={styles.overviewLabel}>Maxed</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewValue}>{techStats.totalResearchPower}</Text>
              <Text style={styles.overviewLabel}>Research Power</Text>
            </View>
          </View>
        </Animated.View>

        {/* Branch Selection */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.branchScroll}
          contentContainerStyle={styles.branchContent}
        >
          {(Object.keys(BRANCH_ICONS) as TechBranch[]).map((branch) => {
            const Icon = BRANCH_ICONS[branch];
            return (
              <TouchableOpacity
                key={branch}
                style={[
                  styles.branchChip,
                  selectedBranch === branch && styles.branchChipActive,
                ]}
                onPress={() => setSelectedBranch(branch)}
              >
                <Icon
                  size={18}
                  color={selectedBranch === branch ? '#fff' : BRANCH_COLORS[branch]}
                />
                <Text style={[
                  styles.branchText,
                  selectedBranch === branch && styles.branchTextActive,
                ]}>
                  {branch.charAt(0).toUpperCase() + branch.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Technology List */}
        <FlatList
          data={branchTechs}
          renderItem={renderTechItem}
          keyExtractor={(item, index) => `${selectedBranch}-${item.name}-${index}`}
          contentContainerStyle={styles.techList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.branchHeader}>
              <Text style={styles.branchTitle}>
                {selectedBranch.charAt(0).toUpperCase() + selectedBranch.slice(1)} Research
              </Text>
              <View style={[styles.branchIndicator, { backgroundColor: BRANCH_COLORS[selectedBranch] }]} />
            </View>
          }
        />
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
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(61, 42, 46, 0.6)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  overviewTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 22,
    color: '#d4af37',
  },
  overviewLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
    marginTop: 4,
  },
  branchScroll: {
    maxHeight: 45,
    marginBottom: 12,
  },
  branchContent: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row',
  },
  branchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(61, 42, 46, 0.5)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
    gap: 8,
  },
  branchChipActive: {
    backgroundColor: '#d4af37',
    borderColor: '#d4af37',
  },
  branchText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#8b7355',
  },
  branchTextActive: {
    color: '#fff',
  },
  techList: {
    padding: 16,
    paddingBottom: 100,
  },
  branchHeader: {
    marginBottom: 16,
  },
  branchTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#fff',
  },
  branchIndicator: {
    width: 60,
    height: 3,
    borderRadius: 2,
    marginTop: 8,
  },
  techCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  techCardLocked: {
    opacity: 0.5,
  },
  techCardComplete: {
    borderColor: '#4CAF50',
  },
  techGradient: {
    padding: 16,
  },
  techHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  techLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  techIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  techInfo: {
    flex: 1,
  },
  techName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
  techNameLocked: {
    color: '#8b7355',
  },
  techDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
    marginTop: 2,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
  },
  levelText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#ffd700',
  },
  maxedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  maxedText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#4CAF50',
  },
  effectsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  effectBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
  },
  effectText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#d4af37',
    textTransform: 'capitalize',
  },
  researchSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  costText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  costDisabled: {
    color: '#8b7355',
  },
});
