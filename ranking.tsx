import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import {
  TrendingUp,
  Crown,
  Swords,
  Users,
  Star,
  Coins,
  Medal,
  Shield,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Mock leaderboard data
const MOCK_LEADERBOARD = [
  { rank: 1, name: 'Emperor Marcus', civilization: 'roman', prestige: 50000, population: 25000 },
  { rank: 2, name: 'Sultan Ahmed', civilization: 'ottoman', prestige: 45000, population: 22000 },
  { rank: 3, name: 'Emperor Chen', civilization: 'eastern', prestige: 42000, population: 20000 },
  { rank: 4, name: 'King Erik', civilization: 'northern', prestige: 38000, population: 18000 },
  { rank: 5, name: 'Sultan Rashid', civilization: 'desert', prestige: 35000, population: 17000 },
  { rank: 6, name: 'Caesar Aurelius', civilization: 'roman', prestige: 32000, population: 15000 },
  { rank: 7, name: 'Shah Mehmed', civilization: 'ottoman', prestige: 28000, population: 13000 },
  { rank: 8, name: 'Dynasty Wei', civilization: 'eastern', prestige: 25000, population: 12000 },
  { rank: 9, name: 'Lord Siegfried', civilization: 'northern', prestige: 22000, population: 11000 },
  { rank: 10, name: 'Sheikh Omar', civilization: 'desert', prestige: 19000, population: 10000 },
];

const CIV_COLORS: Record<string, string> = {
  roman: '#DC143C',
  ottoman: '#228B22',
  eastern: '#8A2BE2',
  northern: '#4682B4',
  desert: '#D2691E',
};

export default function RankingScreen() {
  const { player, kingdom, military, citizens } = useGame();

  const playerStats = useMemo(() => {
    const militaryStrength = military.reduce((sum, u) => sum + u.count * 10, 0);
    return {
      prestige: kingdom?.prestige || 0,
      population: citizens?.filter(c => c.is_alive).length || 0,
      military: militaryStrength,
      civilization: player?.civilization || 'roman',
    };
  }, [player, kingdom, military, citizens]);

  const renderRankItem = ({ item, index }: { item: typeof MOCK_LEADERBOARD[0]; index: number }) => {
    const isPlayer = item.name === player?.display_name;
    const civColor = CIV_COLORS[item.civilization] || '#d4af37';

    return (
      <Animated.View entering={SlideInUp.delay(index * 40)}>
        <View style={[styles.rankCard, isPlayer && styles.playerCard]}>
          <LinearGradient
            colors={isPlayer ? ['#4a3a3e', '#3d2a2e'] : ['rgba(61,42,46,0.6)', 'rgba(45,31,36,0.6)']}
            style={styles.rankGradient}
          >
            <View style={styles.rankOrder}>
              {index < 3 ? (
                <View style={[styles.medalBadge, { backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32' }]}>
                  <Medal size={20} color="#fff" />
                  <Text style={styles.rankNumber}>{index + 1}</Text>
                </View>
              ) : (
                <Text style={styles.rankText}>#{index + 1}</Text>
              )}
            </View>

            <View style={styles.rankInfo}>
              <View style={styles.rulerName}>
                {index < 3 && <Crown size={14} color={civColor} />}
                <Text style={styles.rankName}>{item.name}</Text>
              </View>
              <Text style={styles.rankCiv}>{item.civilization.charAt(0).toUpperCase() + item.civilization.slice(1)}</Text>
            </View>

            <View style={styles.rankStats}>
              <View style={styles.rankStat}>
                <Star size={14} color="#ffd700" />
                <Text style={styles.rankStatValue}>{(item.prestige / 1000).toFixed(1)}K</Text>
              </View>
              <View style={styles.rankStat}>
                <Users size={14} color="#4CAF50" />
                <Text style={styles.rankStatValue}>{(item.population / 1000).toFixed(1)}K</Text>
              </View>
            </View>

            <View style={[styles.civIndicator, { backgroundColor: civColor }]} />
          </LinearGradient>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Player Rank Card */}
        <Animated.View entering={FadeIn} style={styles.playerRankCard}>
          <LinearGradient
            colors={['#4a3a3e', '#3d2a2e']}
            style={styles.playerRankGradient}
          >
            <View style={styles.playerRankHeader}>
              <Crown size={32} color="#d4af37" />
              <View style={styles.playerRankTitle}>
                <Text style={styles.playerName}>{player?.display_name || 'Ruler'}</Text>
                <Text style={styles.playerCiv}>
                  {(player?.civilization?.charAt(0)?.toUpperCase() || 'R') + (player?.civilization?.slice(1) || 'oman')} Empire
                </Text>
              </View>
            </View>

            <View style={styles.playerStats}>
              <View style={styles.playerStatBlock}>
                <Star size={20} color="#ffd700" />
                <Text style={styles.playerStatValue}>{playerStats.prestige}</Text>
                <Text style={styles.playerStatLabel}>Prestige</Text>
              </View>
              <View style={styles.playerStatBlock}>
                <Users size={20} color="#4CAF50" />
                <Text style={styles.playerStatValue}>{playerStats.population}</Text>
                <Text style={styles.playerStatLabel}>Population</Text>
              </View>
              <View style={styles.playerStatBlock}>
                <Swords size={20} color="#ff6b6b" />
                <Text style={styles.playerStatValue}>{playerStats.military}</Text>
                <Text style={styles.playerStatLabel}>Military</Text>
              </View>
            </View>

            <View style={styles.globalRankBadge}>
              <TrendingUp size={18} color="#d4af37" />
              <Text style={styles.globalRankText}>Global Rank: #42</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Leaderboard Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Global Leaderboard</Text>
          <Text style={styles.subtitle}>Top 10 Rulers</Text>
        </View>

        {/* Leaderboard List */}
        <FlatList
          data={MOCK_LEADERBOARD}
          renderItem={renderRankItem}
          keyExtractor={(item, index) => `rank-${index}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <View style={styles.columnHeader}>
                <TrendingUp size={16} color="#d4af37" />
                <Text style={styles.columnText}>Rank</Text>
              </View>
              <View style={styles.columnHeader}>
                <Crown size={16} color="#d4af37" />
                <Text style={styles.columnText}>Ruler</Text>
              </View>
              <View style={styles.columnHeader}>
                <Star size={16} color="#d4af37" />
                <Text style={styles.columnText}>Stats</Text>
              </View>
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
  playerRankCard: {
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  playerRankGradient: {
    padding: 20,
  },
  playerRankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  playerRankTitle: {
    flex: 1,
  },
  playerName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 22,
    color: '#d4af37',
  },
  playerCiv: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#8b7355',
    marginTop: 4,
  },
  playerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  playerStatBlock: {
    alignItems: 'center',
    gap: 6,
  },
  playerStatValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 22,
    color: '#fff',
  },
  playerStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
  },
  globalRankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
  },
  globalRankText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 14,
    color: '#d4af37',
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 24,
    color: '#fff',
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#8b7355',
    marginTop: 4,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#3d2a2e',
    marginBottom: 8,
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  columnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#8b7355',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  rankCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  playerCard: {
    borderWidth: 1,
    borderColor: '#d4af37',
  },
  rankGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  rankOrder: {
    width: 50,
    alignItems: 'center',
  },
  medalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rankNumber: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 14,
    color: '#fff',
  },
  rankText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#8b7355',
  },
  rankInfo: {
    flex: 1,
    marginLeft: 8,
  },
  rulerName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rankName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 15,
    color: '#fff',
  },
  rankCiv: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
    marginTop: 2,
  },
  rankStats: {
    flexDirection: 'row',
    gap: 16,
  },
  rankStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rankStatValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  civIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginLeft: 8,
  },
});
