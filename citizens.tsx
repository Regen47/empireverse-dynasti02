import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import type { Citizen, Profession } from '@/types/game';
import { PROFESSIONS } from '@/types/game';
import {
  Search,
  Filter,
  Users,
  Heart,
  Crown,
  Skull,
  Star,
  Coins,
  TrendingUp,
  AlertCircle,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const PROFESSION_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'economy', label: 'Economy' },
  { key: 'military', label: 'Military' },
  { key: 'government', label: 'Government' },
  { key: 'nobility', label: 'Nobility' },
];

export default function CitizensScreen() {
  const { citizens, kingdom, recruitCitizen, resources } = useGame();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'wealth' | 'loyalty' | 'age'>('wealth');

  const filteredCitizens = useMemo(() => {
    let filtered = citizens.filter(c => c.is_alive);

    if (search) {
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(c => {
        const prof = PROFESSIONS[c.profession];
        return prof?.category === categoryFilter;
      });
    }

    filtered.sort((a, b) => {
      if (sortBy === 'wealth') return b.wealth - a.wealth;
      if (sortBy === 'loyalty') return b.loyalty - a.loyalty;
      if (sortBy === 'age') return b.age - a.age;
      return a.name.localeCompare(b.name);
    });

    return filtered;
  }, [citizens, search, categoryFilter, sortBy]);

  const stats = useMemo(() => {
    const alive = citizens.filter(c => c.is_alive);
    return {
      total: alive.length,
      avgWealth: alive.reduce((sum, c) => sum + c.wealth, 0) / Math.max(1, alive.length),
      avgLoyalty: alive.reduce((sum, c) => sum + c.loyalty, 0) / Math.max(1, alive.length),
      avgHappiness: alive.reduce((sum, c) => sum + c.happiness, 0) / Math.max(1, alive.length),
      nobles: alive.filter(c => c.is_noble).length,
      criminals: alive.filter(c => c.is_criminal).length,
      heroes: alive.filter(c => c.is_hero).length,
    };
  }, [citizens]);

  const getTraitColor = (trait: string) => {
    const colors: Record<string, string> = {
      hardworking: '#4CAF50',
      genius: '#9C27B0',
      brave: '#F44336',
      loyal: '#2196F3',
      ambitious: '#FF9800',
      greedy: '#FFC107',
      corrupt: '#795548',
      charismatic: '#E91E63',
      intelligent: '#00BCD4',
      ruthless: '#607D8B',
    };
    return colors[trait] || '#8b7355';
  };

  const renderCitizen = ({ item, index }: { item: Citizen; index: number }) => (
    <Animated.View entering={SlideInRight.delay(index * 50)}>
      <TouchableOpacity style={styles.citizenCard}>
        <LinearGradient
          colors={item.is_noble ? ['#3d2a2e', '#2d1f24'] : ['rgba(45,31,36,0.6)', 'rgba(26,18,22,0.6)']}
          style={styles.citizenGradient}
        >
          {/* Citizen Header */}
          <View style={styles.citizenHeader}>
            <View style={styles.citizenInfo}>
              <Text style={styles.citizenName}>{item.name}</Text>
              <View style={styles.citizenMeta}>
                <Text style={styles.citizenAge}>{item.age} yrs</Text>
                <Text style={styles.citizenDot}>|</Text>
                <Text style={styles.profession}>{PROFESSIONS[item.profession]?.name || item.profession}</Text>
              </View>
            </View>
            {item.is_noble && (
              <View style={styles.nobleBadge}>
                <Crown size={16} color="#d4af37" />
              </View>
            )}
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statMini}>
              <Coins size={14} color="#ffd700" />
              <Text style={styles.statMiniValue}>{item.wealth}</Text>
            </View>
            <View style={styles.statMini}>
              <Heart size={14} color="#ff6b6b" />
              <Text style={styles.statMiniValue}>{item.happiness}%</Text>
            </View>
            <View style={styles.statMini}>
              <TrendingUp size={14} color="#4CAF50" />
              <Text style={styles.statMiniValue}>{item.loyalty}%</Text>
            </View>
            <View style={styles.statMini}>
              <Star size={14} color="#d4af37" />
              <Text style={styles.statMiniValue}>{item.health}%</Text>
            </View>
          </View>

          {/* Traits */}
          {item.personality_traits.length > 0 && (
            <View style={styles.traitsRow}>
              {item.personality_traits.slice(0, 3).map((trait) => (
                <View key={trait} style={[styles.traitBadge, { backgroundColor: getTraitColor(trait) + '30' }]}>
                  <Text style={[styles.traitText, { color: getTraitColor(trait) }]}>
                    {trait}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Warnings */}
          {(item.loyalty < 40 || item.happiness < 40 || item.is_criminal) && (
            <View style={styles.warningRow}>
              {item.loyalty < 40 && (
                <View style={styles.warning}>
                  <AlertCircle size={12} color="#ff6b6b" />
                  <Text style={styles.warningText}>Disloyal</Text>
                </View>
              )}
              {item.happiness < 40 && (
                <View style={styles.warning}>
                  <AlertCircle size={12} color="#ffa500" />
                  <Text style={styles.warningText}>Unhappy</Text>
                </View>
              )}
              {item.is_criminal && (
                <View style={styles.warning}>
                  <Skull size={12} color="#ff4444" />
                  <Text style={styles.warningText}>Criminal</Text>
                </View>
              )}
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Header Stats */}
        <Animated.View entering={FadeIn} style={styles.headerStats}>
          <View style={styles.statBlock}>
            <Users size={20} color="#d4af37" />
            <Text style={styles.statBigValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Population</Text>
          </View>
          <View style={styles.statBlock}>
            <Crown size={20} color="#ffd700" />
            <Text style={styles.statBigValue}>{stats.nobles}</Text>
            <Text style={styles.statLabel}>Nobles</Text>
          </View>
          <View style={styles.statBlock}>
            <TrendingUp size={20} color="#4CAF50" />
            <Text style={styles.statBigValue}>{Math.floor(stats.avgLoyalty)}%</Text>
            <Text style={styles.statLabel}>Loyalty</Text>
          </View>
        </Animated.View>

        {/* Search and Filters */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={18} color="#8b7355" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search citizens..."
              placeholderTextColor="#8b7355"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          {PROFESSION_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.filterChip,
                categoryFilter === cat.key && styles.filterChipActive,
              ]}
              onPress={() => setCategoryFilter(cat.key)}
            >
              <Text style={[
                styles.filterChipText,
                categoryFilter === cat.key && styles.filterChipTextActive,
              ]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Sort Options */}
        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          {['name', 'wealth', 'loyalty', 'age'].map((sort) => (
            <TouchableOpacity
              key={sort}
              style={[styles.sortChip, sortBy === sort && styles.sortChipActive]}
              onPress={() => setSortBy(sort as typeof sortBy)}
            >
              <Text style={[styles.sortChipText, sortBy === sort && styles.sortChipTextActive]}>
                {sort.charAt(0).toUpperCase() + sort.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Citizen List */}
        <FlatList
          data={filteredCitizens}
          renderItem={renderCitizen}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.citizenList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Users size={48} color="#3d2a2e" />
              <Text style={styles.emptyText}>No citizens found</Text>
            </View>
          }
        />

        {/* Recruit Button */}
        {resources && resources.gold >= 50 && (
          <TouchableOpacity
            style={styles.recruitButton}
            onPress={() => recruitCitizen()}
          >
            <LinearGradient
              colors={['#d4af37', '#b8860b']}
              style={styles.recruitGradient}
            >
              <Users size={20} color="#fff" />
              <Text style={styles.recruitText}>Recruit Citizen (50 Gold)</Text>
            </LinearGradient>
          </TouchableOpacity>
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
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderBottomWidth: 1,
    borderBottomColor: '#3d2a2e',
  },
  statBlock: {
    alignItems: 'center',
    gap: 4,
  },
  statBigValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 24,
    color: '#fff',
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },
  searchContainer: {
    padding: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(61, 42, 46, 0.6)',
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#fff',
  },
  filterScroll: {
    maxHeight: 50,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  filterChipActive: {
    backgroundColor: '#d4af37',
    borderColor: '#d4af37',
  },
  filterChipText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#8b7355',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  sortLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#8b7355',
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(61, 42, 46, 0.3)',
  },
  sortChipActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.3)',
  },
  sortChipText: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
  },
  sortChipTextActive: {
    color: '#d4af37',
  },
  citizenList: {
    padding: 16,
    paddingBottom: 100,
  },
  citizenCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  citizenGradient: {
    padding: 16,
  },
  citizenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  citizenInfo: {
    flex: 1,
  },
  citizenName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  citizenMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  citizenAge: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
  },
  citizenDot: {
    color: '#3d2a2e',
    fontSize: 10,
  },
  profession: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#d4af37',
  },
  nobleBadge: {
    padding: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
  },
  statMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statMiniValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  traitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  traitBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  traitText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    textTransform: 'capitalize',
  },
  warningRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  warningText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#ff6b6b',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#8b7355',
  },
  recruitButton: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  recruitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  recruitText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
});
