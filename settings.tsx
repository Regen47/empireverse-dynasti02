import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import {
  Crown,
  Volume2,
  Music,
  Bell,
  Clock,
  Globe,
  Sun,
  Moon,
  Shield,
  Database,
  Info,
  LogOut,
  ChevronRight,
  Star,
} from 'lucide-react-native';
import Animated from 'react-native-reanimated';

export default function SettingsScreen() {
  const { player, kingdom, settings, signOut } = useGame();

  const [soundEnabled, setSoundEnabled] = React.useState(true);
  const [musicEnabled, setMusicEnabled] = React.useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [darkTheme, setDarkTheme] = React.useState(true);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? Your progress is saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };

  const SettingRow = ({
    icon: Icon,
    title,
    subtitle,
    value,
    onValueChange,
    showArrow = false,
    onPress,
  }: {
    icon: React.ComponentType<{ size: number; color: string }>;
    title: string;
    subtitle?: string;
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    showArrow?: boolean;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress && !onValueChange}
    >
      <View style={styles.settingIcon}>
        <Icon size={22} color="#d4af37" />
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {onValueChange !== undefined ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#3d2a2e', true: '#d4af37' }}
          thumbColor={value ? '#fff' : '#8b7355'}
        />
      ) : showArrow ? (
        <ChevronRight size={20} color="#8b7355" />
      ) : null}
    </TouchableOpacity>
  );

  const Divider = () => <View style={styles.divider} />;

  const SettingSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Player Info Card */}
          <Animated.View style={styles.playerCard}>
            <LinearGradient
              colors={['#4a3a3e', '#3d2a2e']}
              style={styles.playerGradient}
            >
              <View style={styles.playerHeader}>
                <Crown size={40} color="#d4af37" />
                <View style={styles.playerInfo}>
                  <Text style={styles.playerName}>{player?.display_name || 'Unknown Ruler'}</Text>
                  <Text style={styles.playerCiv}>
                    {(player?.civilization?.charAt(0)?.toUpperCase() || 'R') + (player?.civilization?.slice(1) || 'oman')} {kingdom?.progression_level || 'Village'}
                  </Text>
                </View>
              </View>
              <View style={styles.playerStats}>
                <View style={styles.playerStat}>
                  <Star size={16} color="#ffd700" />
                  <Text style={styles.playerStatValue}>{kingdom?.prestige || 0}</Text>
                  <Text style={styles.playerStatLabel}>Prestige</Text>
                </View>
                <View style={styles.playerStat}>
                  <Crown size={16} color="#8b7355" />
                  <Text style={styles.playerStatValue}>{player?.total_play_time || 0}</Text>
                  <Text style={styles.playerStatLabel}>Minutes Played</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Audio Settings */}
          <SettingSection title="Audio">
            <SettingRow
              icon={Volume2}
              title="Sound Effects"
              subtitle="Enable game sounds"
              value={soundEnabled}
              onValueChange={setSoundEnabled}
            />
            <Divider />
            <SettingRow
              icon={Music}
              title="Background Music"
              subtitle="Enable ambient music"
              value={musicEnabled}
              onValueChange={setMusicEnabled}
            />
          </SettingSection>

          {/* Notifications */}
          <SettingSection title="Notifications">
            <SettingRow
              icon={Bell}
              title="Push Notifications"
              subtitle="Get alerts about important events"
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
            />
          </SettingSection>

          {/* Display Settings */}
          <SettingSection title="Display">
            <SettingRow
              icon={Moon}
              title="Dark Theme"
              subtitle="Use dark color scheme"
              value={darkTheme}
              onValueChange={setDarkTheme}
            />
          </SettingSection>

          {/* Game Info */}
          <SettingSection title="Game Info">
            <SettingRow
              icon={Clock}
              title="Current Game Day"
              subtitle={`${Math.floor((Date.now() - new Date(player?.created_at || Date.now()).getTime()) / 86400000)} days elapsed`}
              showArrow
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon={Globe}
              title="Language"
              subtitle="English"
              showArrow
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon={Info}
              title="Version"
              subtitle="1.0.0"
              showArrow
              onPress={() => {}}
            />
          </SettingSection>

          {/* Account */}
          <SettingSection title="Account">
            <SettingRow
              icon={Shield}
              title="Privacy Policy"
              showArrow
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon={Database}
              title="Data Management"
              subtitle="Manage your game data"
              showArrow
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon={LogOut}
              title="Sign Out"
              onPress={handleSignOut}
            />
          </SettingSection>

          {/* Credits */}
          <View style={styles.credits}>
            <Text style={styles.creditsTitle}>EmpireVerse: Dynasty of Civilizations</Text>
            <Text style={styles.creditsText}>A grand strategy simulation game</Text>
            <Text style={styles.creditsText}>Built with React Native & Expo</Text>
            <Text style={styles.creditsVersion}>Version 1.0.0</Text>
          </View>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  playerCard: {
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#d4af37',
  },
  playerGradient: {
    padding: 20,
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 16,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#fff',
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
    borderTopWidth: 1,
    borderTopColor: '#3d2a2e',
    paddingTop: 16,
  },
  playerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playerStatValue: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
  },
  playerStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: '#8b7355',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#d4af37',
    marginBottom: 12,
    marginLeft: 4,
  },
  sectionContent: {
    backgroundColor: 'rgba(61, 42, 46, 0.4)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3d2a2e',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: '#fff',
  },
  settingSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#3d2a2e',
    marginLeft: 70,
  },
  credits: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 24,
  },
  creditsTitle: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#d4af37',
    marginBottom: 8,
  },
  creditsText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
    marginTop: 4,
  },
  creditsVersion: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: '#3d2a2e',
    marginTop: 12,
  },
});
