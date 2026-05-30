import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import {
  Crown,
  Heart,
  Users,
  Star,
  Skull,
  TrendingUp,
  Coins,
  Shield,
  Baby,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function DynastyScreen() {
  const { dynasty, citizens, kingdom, player } = useGame();

  const familyMembers = useMemo(() => {
    // In a full implementation, this would fetch from the citizens table
    // For now, we'll generate from existing citizens
    const nobles = citizens.filter(c => c.is_alive && c.is_noble);
    const ruler = citizens.find(c => c.profession === 'ruler' && c.is_alive);
    const heirs = citizens.filter(c => c.profession === 'heir' && c.is_alive);

    const family = [];
    if (ruler) family.push({ ...ruler, role: 'Ruler' });
    if (heirs.length > 0) {
      heirs.forEach(h => family.push({ ...h, role: 'Heir' }));
    }
    nobles.filter(n => !family.some(f => f.id === n.id)).forEach(n => {
      family.push({ ...n, role: 'Noble' });
    });

    return family;
  }, [citizens]);

  const dynastyStats = useMemo(() => {
    const family = familyMembers;
    const aliveCount = family.filter(m => m.is_alive).length;
    const avgLoyalty = family.reduce((sum, m) => sum + m.loyalty, 0) / Math.max(1, family.length);
    const avgAge = family.reduce((sum, m) => sum + m.age, 0) / Math.max(1, family.length);

    return {
      aliveCount,
      avgLoyalty: Math.floor(avgLoyalty),
      avgAge: Math.floor(avgAge),
      totalWealth: family.reduce((sum, m) => sum + m.wealth, 0),
    };
  }, [familyMembers]);

  const renderFamilyMember = ({ item, index }: { item: typeof familyMembers[0]; index: number }) => (
    <Animated.View entering={SlideInUp.delay(index * 80)}>
      <View style={[styles.familyCard, item.role === 'Ruler' && styles.rulerCard]}>
        <LinearGradient
          colors={item.role === 'Ruler' ? ['#4a3a3e', '#3d2a2e'] : ['#3d2a2e', '#2d1f24']}
          style={styles.familyGradient}
        >
          <View style={styles.familyHeader}>
            {item.role === 'Ruler' && (
              <View style={styles.crownIcon}>
                <Crown size={24} color="#d4af37" />
              </View>
            )}
            <View style={styles.familyInfo}>
              <Text style={styles.familyName}>{item.name}</Text>
              <View style={styles.roleRow}>
                <View style={[styles.roleBadge, item.role === 'Ruler' && styles.rulerBadge]}>
                  <Text style={styles.roleText}>
                    {item.role.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.ageText}>{item.age} years old</Text>
              </View>
            </View>
          </View>

          <View style={styles.familyStats}>
            <View style={styles.familyStat}>
              <Coins size={14} color="#ffd700" />
              <Text style={styles.familyStatValue}>{item.wealth}</Text>
              <Text style={styles.familyStatLabel}>Wealth</Text>
            </View>
            <View style={styles.familyStat}>
              <Heart size={14} color="#ff6b6b" />
              <Text style={styles.familyStatValue}>{item.happiness}%</Text>
              <Text style={styles.familyStatLabel}>Happy</Text>
            </View>
            <View style={styles.familyStat}>
              <TrendingUp size={14} color="#4CAF50" />
              <Text style={styles.familyStatValue}>{item.loyalty}%</Text>
              <Text style={styles.familyStatLabel}>Loyal</Text>
            </View>
            <View style={styles.familyStat}>
              <Shield size={14} color="#2196F3" />
              <Text style={styles.familyStatValue}>{item.health}%</Text>
              <Text style={styles.familyStatLabel}>Health</Text>
            </View>
          </View>

          {item.personality_traits.length > 0 && (
            <View style={styles.traitsRow}>
              {item.personality_traits.slice(0, 3).map(trait => (
                <View key={trait} style={styles.traitBadge}>
                  <Text style={styles.traitText}>{trait}</Text>
                </View>
              ))}
            </View>
          )}
        </LinearGradient>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Dynasty Header */}
        <Animated.View entering={FadeIn} style={styles.headerCard}>
          <LinearGradient
            colors={['#4a3a3e', '#3d2a2e']}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View style={styles.crownBadge}>
                <Crown size={48} color="#d4af37" />
              </View>
              <Text style={styles.dynastyName}>
                {dynasty?.name || 'House of Rulers'}
              </Text>
              <Text style={styles.kingdomLabel}>{kingdom?.name}</Text>

              <View style={styles.generationBadge}>
                <Text style={styles.generationText}>
                  Generation {dynasty?.generations || 1}
                </Text>
              </View>
            </View>

            <View style={styles.headerStats}>
              <View style={styles.headerStat}>
                <Star size={18} color="#ffd700" />
                <Text style={styles.headerStatValue}>{dynasty?.dynasty_prestige || 0}</Text>
                <Text style={styles.headerStatLabel}>Prestige</Text>
              </View>
              <View style={[styles.headerStat, { borderRightWidth: 0 }]}>
                <Users size={18} color="#d4af37" />
                <Text style={styles.headerStatValue}>{dynastyStats.aliveCount}</Text>
                <Text style={styles.headerStatLabel}>Members</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Stats */}
        <View style={styles.quickStatsRow}>
          <View style={styles.quickStat}>
            <Heart size={16} color="#ff6b6b" />
            <Text style={styles.quickStatValue}>{dynastyStats.avgLoyalty}%</Text>
            <Text style={styles.quickStatLabel}>Avg Loyalty</Text>
          </View>
          <View style={styles.quickStat}>
            <Coins size={16} color="#ffd700" />
            <Text style={styles.quickStatValue}>{dynastyStats.totalWealth}</Text>
            <Text style={styles.quickStatLabel}>Family Wealth</Text>
          </View>
          <View style={styles.quickStat}>
            <Baby size={16} color="#E91E63" />
            <Text style={styles.quickStatValue}>{dynastyStats.avgAge}</Text>
            <Text style={styles.quickStatLabel}>Avg Age</Text>
          </View>
        </View>

        {/* Family Members */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Dynasty Members</Text>
        </View>

        <FlatList
          data={familyMembers}
          renderItem={renderFamilyMember}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.familyList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Crown size={48} color="#3d2a2e" />
              <Text style={styles.emptyText}>No dynasty members found</Text>
            </View>
          }
        />

        {/* Dynasty Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={['#d4af37', '#b8860b']}
              style={styles.actionGradient}
            >
              <Baby size={18} color="#fff" />
              <Text style={styles.actionText}>Arrange Marriage</Text>
            </LinearGradient>
          </TouchableOpacity>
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
  headerCard: {
    margin: 16,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  headerGradient: {
    padding: 24,
  },
  headerContent: {
    alignItems: 'center',
    marginBottom: 20,
  },
  crownBadge: {
    marginBottom: 12,
  },
  dynastyName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 28,
    color: '#d4af37',
    textAlign: 'center',
  },
  kingdomLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#8b7355',
    marginTop: 6,
  },
  generationBadge: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  generationText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#d4af37',
  },
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
    paddingTop: 16,
  },
  headerStat: {
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#3d2a2e',
    paddingHorizontal: 24,
    gap: 6,
  },
  headerStatValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 22,
    color: '#fff',
  },
  headerStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
  },
  quickStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  quickStat: {
    alignItems: 'center',
    gap: 4,
  },
  quickStatValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  quickStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#d4af37',
  },
  familyList: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  familyCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  rulerCard: {
    borderColor: '#d4af37',
    borderWidth: 2,
  },
  familyGradient: {
    padding: 16,
  },
  familyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  crownIcon: {
    marginRight: 12,
  },
  familyInfo: {
    flex: 1,
  },
  familyName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 10,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  rulerBadge: {
    backgroundColor: '#d4af37',
  },
  roleText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#fff',
    letterSpacing: 1,
  },
  ageText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
  },
  familyStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  familyStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  familyStatValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#fff',
  },
  familyStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },
  traitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  traitBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
  },
  traitText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#d4af37',
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#8b7355',
  },
  actionsSection: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  actionButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  actionText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
});
