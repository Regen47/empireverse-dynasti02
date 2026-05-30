import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import { useRouter } from 'expo-router';
import { NewGameScreen } from '@/components/screens/NewGameScreen';
import {
  Crown,
  Users,
  Coins,
  Wheat,
  TreeDeciduous as Tree,
  Pickaxe,
  Building2,
  Swords,
  Shield,
  TrendingUp,
  Sparkles,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function KingdomScreen() {
  const { player, kingdom, resources, citizens, buildings, military, isLoading, refreshGameData } = useGame();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.loadingGradient}>
          <Crown size={64} color="#d4af37" />
          <Text style={styles.loadingText}>Loading EmpireVerse...</Text>
        </LinearGradient>
      </View>
    );
  }

  if (!player || !kingdom) {
    return <NewGameScreen />;
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshGameData();
    setRefreshing(false);
  };

  const getProgressionColor = (level: string) => {
    const colors: Record<string, string> = {
      village: '#8b7355',
      town: '#a0826d',
      city: '#d4af37',
      province: '#b8860b',
      kingdom: '#ffd700',
      empire: '#ff6b35',
    };
    return colors[level] || '#8b7355';
  };

  const totalMilitary = military.reduce((sum, unit) => sum + unit.count, 0);
  const aliveCitizens = citizens.filter(c => c.is_alive).length;
  const activeBuildings = buildings.filter(b => b.is_active).length;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#d4af37" />
          }
        >
          {/* Kingdom Header */}
          <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
            <View style={styles.crownIcon}>
              <Crown size={40} color="#d4af37" />
            </View>
            <Text style={styles.kingdomName}>{kingdom.name}</Text>
            <View style={[styles.levelBadge, { backgroundColor: getProgressionColor(kingdom.progression_level) }]}>
              <Text style={styles.levelText}>{kingdom.progression_level.toUpperCase()}</Text>
            </View>
          </Animated.View>

          {/* Kingdom Stats Overview */}
          <Animated.View entering={FadeIn.delay(200)} style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Users size={24} color="#d4af37" />
                <Text style={styles.statValue}>{aliveCitizens}</Text>
                <Text style={styles.statLabel}>Population</Text>
              </View>
              <View style={styles.statItem}>
                <Shield size={24} color="#c0c0c0" />
                <Text style={styles.statValue}>{kingdom.stability}%</Text>
                <Text style={styles.statLabel}>Stability</Text>
              </View>
              <View style={styles.statItem}>
                <Sparkles size={24} color="#ffd700" />
                <Text style={styles.statValue}>{kingdom.prestige}</Text>
                <Text style={styles.statLabel}>Prestige</Text>
              </View>
            </View>
          </Animated.View>

          {/* Resources Section */}
          <Animated.View entering={SlideInRight.delay(300)} style={styles.section}>
            <Text style={styles.sectionTitle}>Resources</Text>
            <View style={styles.resourcesGrid}>
              {resources && [
                { icon: Wheat, label: 'Food', value: resources.food, color: '#90EE90' },
                { icon: Tree, label: 'Wood', value: resources.wood, color: '#DEB887' },
                { icon: Pickaxe, label: 'Stone', value: resources.stone, color: '#A9A9A9' },
                { icon: Pickaxe, label: 'Iron', value: resources.iron, color: '#708090' },
                { icon: Coins, label: 'Gold', value: resources.gold, color: '#FFD700' },
              ].map((resource, index) => (
                <Animated.View
                  key={resource.label}
                  entering={FadeIn.delay(400 + index * 50)}
                  style={styles.resourceCard}
                >
                  <resource.icon size={28} color={resource.color} />
                  <Text style={styles.resourceValue}>{Math.floor(resource.value)}</Text>
                  <Text style={styles.resourceLabel}>{resource.label}</Text>
                </Animated.View>
              ))}
            </View>
          </Animated.View>

          {/* Quick Stats Grid */}
          <Animated.View entering={FadeIn.delay(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Kingdom Overview</Text>
            <View style={styles.quickStatsGrid}>
              <View style={styles.quickStatCard}>
                <Building2 size={32} color="#8b7355" />
                <Text style={styles.quickStatValue}>{activeBuildings}</Text>
                <Text style={styles.quickStatLabel}>Buildings</Text>
              </View>
              <View style={styles.quickStatCard}>
                <Swords size={32} color="#cd5c5c" />
                <Text style={styles.quickStatValue}>{totalMilitary}</Text>
                <Text style={styles.quickStatLabel}>Soldiers</Text>
              </View>
              <View style={styles.quickStatCard}>
                <TrendingUp size={32} color="#4a9c6d" />
                <Text style={styles.quickStatValue}>{kingdom.happiness}%</Text>
                <Text style={styles.quickStatLabel}>Happiness</Text>
              </View>
              <View style={styles.quickStatCard}>
                <Coins size={32} color="#ffd700" />
                <Text style={styles.quickStatValue}>{kingdom.treasury_gold}</Text>
                <Text style={styles.quickStatLabel}>Treasury</Text>
              </View>
            </View>
          </Animated.View>

          {/* Civilization Bonus */}
          <Animated.View entering={FadeIn.delay(600)} style={styles.civilizationCard}>
            <LinearGradient
              colors={['#3d2a2e', '#2d1f24']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.civGradient}
            >
              <Crown size={36} color="#d4af37" />
              <View style={styles.civInfo}>
                <Text style={styles.civName}>
                  {player.civilization.charAt(0).toUpperCase() + player.civilization.slice(1)} {kingdom.progression_level === 'empire' ? 'Dynasty' : 'Kingdom'}
                </Text>
                <Text style={styles.civBonus}>Active Bonuses Applied</Text>
              </View>
              <View style={styles.taxRateContainer}>
                <Text style={styles.taxRateLabel}>Tax Rate</Text>
                <Text style={styles.taxRateValue}>{kingdom.tax_rate}%</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Recent Activity Placeholder */}
          <Animated.View entering={FadeIn.delay(700)} style={styles.activitySection}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <View style={styles.activityCard}>
              <Text style={styles.activityText}>The kingdom is thriving...</Text>
              <Text style={styles.activitySubtext}>Citizens are going about their daily lives.</Text>
            </View>
          </Animated.View>
        </ScrollView>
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
  loadingContainer: {
    flex: 1,
  },
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontFamily: 'Cinzel-Regular',
    fontSize: 24,
    color: '#d4af37',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  crownIcon: {
    marginBottom: 12,
  },
  kingdomName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 32,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  levelBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 8,
  },
  levelText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#fff',
    letterSpacing: 2,
  },
  statsCard: {
    backgroundColor: 'rgba(45, 31, 36, 0.8)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 28,
    color: '#fff',
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#d4af37',
    marginBottom: 16,
  },
  resourcesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  resourceCard: {
    width: (width - 60) / 5,
    backgroundColor: 'rgba(61, 42, 46, 0.5)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  resourceValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
    marginTop: 6,
  },
  resourceLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
    marginTop: 2,
  },
  quickStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickStatCard: {
    width: (width - 68) / 4,
    backgroundColor: 'rgba(61, 42, 46, 0.6)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  quickStatValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 22,
    color: '#fff',
    marginTop: 8,
  },
  quickStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
    marginTop: 4,
  },
  civilizationCard: {
    marginTop: 24,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  civGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  civInfo: {
    flex: 1,
  },
  civName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#d4af37',
  },
  civBonus: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
    marginTop: 4,
  },
  taxRateContainer: {
    alignItems: 'center',
  },
  taxRateLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },
  taxRateValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 24,
    color: '#d4af37',
  },
  activitySection: {
    marginTop: 24,
  },
  activityCard: {
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  activityText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#fff',
  },
  activitySubtext: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
    marginTop: 4,
  },
});
