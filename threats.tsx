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
import type { DarkFaction, WorldEvent, Crime } from '@/types/game';
import {
  Skull,
  AlertTriangle,
  Shield,
  Eye,
  Users,
  TrendingDown,
  Coins,
  Swords,
  Scroll,
  BookOpen,
  MapPin,
  Calendar,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const FACTION_ICONS: Record<string, React.ComponentType<{ size: number; color: string }>> = {
  bandits: Skull,
  pirates: Swords,
  secret_society: Eye,
  rebels: Users,
  traitor_nobles: Crown,
};

const THREAT_LEVELS = ['Low', 'Medium', 'High', 'Critical'];

const TABS = [
  { key: 'factions', label: 'Dark Factions', icon: Skull },
  { key: 'events', label: 'World Events', icon: AlertTriangle },
  { key: 'crimes', label: 'Crimes', icon: Scroll },
];

import { Crown } from 'lucide-react-native';

export default function ThreatsScreen() {
  const { darkFactions, worldEvents, crimes, kingdom, citizens } = useGame();
  const [activeTab, setActiveTab] = useState('factions');

  const threatStats = useMemo(() => {
    const totalThreat = darkFactions
      .filter(f => f.is_active)
      .reduce((sum, f) => sum + f.threat_level, 0);

    const totalPower = darkFactions
      .filter(f => f.is_active)
      .reduce((sum, f) => sum + f.power, 0);

    const crimeRate = kingdom && kingdom.population > 0
      ? (crimes.filter(c => !c.is_resolved).length / Math.max(1, kingdom.population)) * 100
      : 0;

    const unhappyCount = citizens.filter(c => c.is_alive && c.happiness < 40).length;
    const rebelRisk = unhappyCount > 0 ? (unhappyCount / Math.max(1, citizens.filter(c => c.is_alive).length)) * 100 : 0;

    return {
      totalThreat,
      totalPower,
      crimeRate: Math.min(100, Math.floor(crimeRate)),
      rebelRisk: Math.floor(rebelRisk),
      activeFactions: darkFactions.filter(f => f.is_active).length,
      activeEvents: worldEvents.filter(e => e.is_active).length,
      unsolvedCrimes: crimes.filter(c => !c.is_resolved).length,
    };
  }, [darkFactions, worldEvents, crimes, kingdom, citizens]);

  const renderFaction = ({ item, index }: { item: DarkFaction; index: number }) => {
    const Icon = FACTION_ICONS[item.faction_type] || Skull;
    const threatPercent = Math.min(100, item.threat_level);

    return (
      <Animated.View entering={SlideInRight.delay(index * 50)}>
        <View style={styles.factionCard}>
          <LinearGradient
            colors={['#5d3a3e', '#4a2a2e']}
            style={styles.factionGradient}
          >
            <View style={styles.factionHeader}>
              <View style={styles.factionIcon}>
                <Icon size={28} color="#ff6b6b" />
              </View>
              <View style={styles.factionInfo}>
                <Text style={styles.factionName}>{item.name}</Text>
                <Text style={styles.factionType}>
                  {item.faction_type.replace(/_/g, ' ').toUpperCase()}
                </Text>
              </View>
              <View style={[
                styles.threatBadge,
                item.threat_level < 30 && styles.threatLow,
                item.threat_level >= 30 && item.threat_level < 60 && styles.threatMedium,
                item.threat_level >= 60 && item.threat_level < 80 && styles.threatHigh,
                item.threat_level >= 80 && styles.threatCritical,
              ]}>
                <Text style={styles.threatText}>{item.threat_level}</Text>
              </View>
            </View>

            <View style={styles.factionStats}>
              <View style={styles.factionStat}>
                <Users size={14} color="#ff6b6b" />
                <Text style={styles.factionStatValue}>{item.member_count}</Text>
                <Text style={styles.factionStatLabel}>Members</Text>
              </View>
              <View style={styles.factionStat}>
                <Swords size={14} color="#dc3545" />
                <Text style={styles.factionStatValue}>{item.power}</Text>
                <Text style={styles.factionStatLabel}>Power</Text>
              </View>
              <View style={styles.factionStat}>
                <Eye size={14} color="#8b7355" />
                <Text style={styles.factionStatValue}>{item.influence}%</Text>
                <Text style={styles.factionStatLabel}>Influence</Text>
              </View>
            </View>

            {item.territory && (
              <View style={styles.territoryRow}>
                <MapPin size={12} color="#8b7355" />
                <Text style={styles.territoryText}>Territory: {item.territory}</Text>
              </View>
            )}

            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.factionAction}>
                <Shield size={14} color="#d4af37" />
                <Text style={styles.factionActionText}>Send Guards</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.factionAction}>
                <Eye size={14} color="#d4af37" />
                <Text style={styles.factionActionText}>Spy</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </Animated.View>
    );
  };

  const renderEvent = ({ item, index }: { item: WorldEvent }) => (
    <Animated.View entering={SlideInRight.delay(index * 50)}>
      <View style={styles.eventCard}>
        <LinearGradient
            colors={['#4d3a3e', '#3d2a2e']}
            style={styles.eventGradient}
          >
          <View style={styles.eventHeader}>
            <View style={styles.eventIcon}>
              <AlertTriangle size={28} color='#ffa500' />
            </View>
            <View style={styles.eventInfo}>
              <Text style={styles.eventName}>{item.event_name}</Text>
              <Text style={styles.eventType}>
                {item.event_type.replace(/_/g, ' ').toUpperCase()}
              </Text>
            </View>
            <View style={[
              styles.severityBadge,
              item.severity < 30 && styles.severityLow,
              item.severity >= 30 && item.severity < 60 && styles.severityMedium,
              item.severity >= 60 && styles.severityHigh,
            ]}>
              <Text style={styles.severityText}>{THREAT_LEVELS[Math.floor(item.severity / 25)]}</Text>
            </View>
          </View>

          {item.description && (
            <Text style={styles.eventDesc}>{item.description}</Text>
          )}

          <View style={styles.eventStats}>
            <View style={styles.eventStat}>
              <TrendingDown size={14} color="#dc3545" />
              <Text style={styles.eventStatValue}>{item.economic_impact}%</Text>
              <Text style={styles.eventStatLabel}>Economic Impact</Text>
            </View>
            <View style={styles.eventStat}>
              <Skull size={14} color="#dc3545" />
              <Text style={styles.eventStatValue}>{item.casualties}</Text>
              <Text style={styles.eventStatLabel}>Casualties</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    </Animated.View>
  );

  const renderCrime = ({ item, index }: { item: Crime }) => (
    <Animated.View entering={SlideInRight.delay(index * 50)}>
      <View style={styles.crimeCard}>
        <LinearGradient
          colors={['#3d2a2e', '#2d1f24']}
          style={styles.crimeGradient}
        >
          <View style={styles.crimeHeader}>
            <View style={styles.crimeTypeBadge}>
              <Text style={styles.crimeType}>{item.crime_type.toUpperCase()}</Text>
            </View>
            <View style={[
              styles.severityBadge,
              item.severity < 30 && styles.severityLow,
              item.severity >= 30 && item.severity < 60 && styles.severityMedium,
              item.severity >= 60 && styles.severityHigh,
            ]}>
              <Text style={styles.severityText}>Sev: {item.severity}</Text>
            </View>
          </View>

          {item.description && (
            <Text style={styles.crimeDesc}>{item.description}</Text>
          )}

          <View style={styles.crimeStats}>
            <View style={styles.crimeStat}>
              <Eye size={12} color="#8b7355" />
              <Text style={styles.crimeStatValue}>{item.witness_count}</Text>
              <Text style={styles.crimeStatLabel}>Witnesses</Text>
            </View>
            <View style={styles.crimeStat}>
              <Scroll size={12} color="#8b7355" />
              <Text style={styles.crimeStatValue}>{item.evidence_level}%</Text>
              <Text style={styles.crimeStatLabel}>Evidence</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        {/* Threat Overview */}
        <Animated.View entering={FadeIn} style={styles.overviewCard}>
          <LinearGradient
            colors={['#5d3a3e', '#4a2a2e']}
            style={styles.overviewGradient}
          >
            <View style={styles.overviewHeader}>
              <Skull size={28} color="#ff6b6b" />
              <Text style={styles.overviewTitle}>Kingdom Threats</Text>
            </View>
            <View style={styles.overviewStats}>
              <View style={styles.overviewStat}>
                <Text style={[styles.overviewValue, { color: '#ff6b6b' }]}>
                  {threatStats.totalThreat}
                </Text>
                <Text style={styles.overviewLabel}>Threat Level</Text>
              </View>
              <View style={styles.overviewStat}>
                <Text style={[styles.overviewValue, { color: '#dc3545' }]}>
                  {threatStats.crimeRate}%
                </Text>
                <Text style={styles.overviewLabel}>Crime Rate</Text>
              </View>
              <View style={styles.overviewStat}>
                <Text style={[styles.overviewValue, { color: '#ffa500' }]}>
                  {threatStats.rebelRisk}%
                </Text>
                <Text style={styles.overviewLabel}>Rebel Risk</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Tab Navigation */}
        <View style={styles.tabsRow}>
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Icon size={18} color={activeTab === tab.key ? '#ff6b6b' : '#8b7355'} />
                <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Content */}
        <View style={styles.contentContainer}>
          {activeTab === 'factions' && (
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Active Dark Factions ({threatStats.activeFactions})</Text>
              <Text style={styles.sectionSubtitle}>Total Power: {threatStats.totalPower}</Text>
            </View>
          )}

          {activeTab === 'factions' && (
            <FlatList
              data={darkFactions.filter(f => f.is_active)}
              renderItem={renderFaction}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Shield size={48} color='#3d2a2e' />
                  <Text style={styles.emptyText}>No active threats</Text>
                  <Text style={styles.emptySubtext}>Your kingdom is safe... for now</Text>
                </View>
              }
            />
          )}

          {activeTab === 'events' && (
            <>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>World Events ({threatStats.activeEvents})</Text>
              </View>
              <FlatList
                data={worldEvents.filter(e => e.is_active)}
                renderItem={renderEvent}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <AlertTriangle size={48} color='#3d2a2e' />
                    <Text style={styles.emptyText}>No active events</Text>
                  </View>
                }
              />
            </>
          )}

          {activeTab === 'crimes' && (
            <>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Unsolved Crimes ({threatStats.unsolvedCrimes})</Text>
              </View>
              <FlatList
                data={crimes.filter(c => !c.is_resolved)}
                renderItem={renderCrime}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <Scroll size={48} color='#3d2a2e' />
                    <Text style={styles.emptyText}>No crimes reported</Text>
                  </View>
                }
              />
            </>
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
    borderWidth: 1,
    borderColor: '#ff6b6b',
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
    fontSize: 20,
    color: '#ff6b6b',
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
    fontSize: 28,
  },
  overviewLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
    marginTop: 4,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(61, 42, 46, 0.5)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
    gap: 8,
  },
  tabActive: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    borderColor: '#ff6b6b',
  },
  tabText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#8b7355',
  },
  tabTextActive: {
    color: '#ff6b6b',
  },
  contentContainer: {
    flex: 1,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#d4af37',
  },
  sectionSubtitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#ff6b6b',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },

  // Faction styles
  factionCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'overflow',
    marginBottom: 12,
  },
  factionGradient: {
    padding: 16,
  },
  factionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  factionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  factionInfo: {
    flex: 1,
  },
  factionName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
  factionType: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#ff6b6b',
    marginTop: 2,
    letterSpacing: 1,
  },
  threatBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 50,
    alignItems: 'center',
  },
  threatLow: { backgroundColor: '#4CAF50' },
  threatMedium: { backgroundColor: '#ff9800' },
  threatHigh: { backgroundColor: '#f44336' },
  threatCritical: { backgroundColor: '#9c27b0' },
  threatText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 14,
    color: '#fff',
  },
  factionStats: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  factionStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  factionStatValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#fff',
  },
  factionStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },
  territoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  territoryText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
  },
  factionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
  },
  factionActionText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#d4af37',
  },

  // Event styles
  eventCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  eventGradient: {
    padding: 16,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 165, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
  eventType: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#ffa500',
    marginTop: 2,
    letterSpacing: 1,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  severityLow: { backgroundColor: '#4CAF50' },
  severityMedium: { backgroundColor: '#ff9800' },
  severityHigh: { backgroundColor: '#f44336' },
  severityText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#fff',
  },
  eventDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#8b7355',
    marginTop: 10,
    lineHeight: 18,
  },
  eventStats: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 12,
  },
  eventStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eventStatValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#fff',
  },
  eventStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
  },

  // Crime styles
  crimeCard: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  crimeGradient: {
    padding: 14,
  },
  crimeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  crimeTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
  },
  crimeType: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#ff6b6b',
    letterSpacing: 0.5,
  },
  crimeDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#8b7355',
    marginTop: 8,
  },
  crimeStats: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  crimeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  crimeStatValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  crimeStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: '#8b7355',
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
});
