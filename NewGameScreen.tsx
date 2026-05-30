import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/contexts/GameContext';
import type { Civilization } from '@/types/game';
import { CIVILIZATIONS } from '@/types/game';
import {
  Crown,
  Shield,
  Coins,
  Users,
  Swords,
  Building2,
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const CIV_ICONS: Record<Civilization, React.ComponentType<{ size: number; color: string }>> = {
  roman: Shield,
  ottoman: Coins,
  eastern: Building2,
  northern: Swords,
  desert: Users,
};

const CIV_COLORS: Record<Civilization, { primary: string; secondary: string }> = {
  roman: { primary: '#8B0000', secondary: '#DC143C' },
  ottoman: { primary: '#006400', secondary: '#228B22' },
  eastern: { primary: '#4B0082', secondary: '#8A2BE2' },
  northern: { primary: '#1E3A5F', secondary: '#4682B4' },
  desert: { primary: '#8B4513', secondary: '#D2691E' },
};

export function NewGameScreen() {
  const { initializeGame, isLoading } = useGame();
  const [step, setStep] = useState<'name' | 'civilization'>('name');
  const [playerName, setPlayerName] = useState('');
  const [selectedCiv, setSelectedCiv] = useState<Civilization | null>(null);

  const handleNameSubmit = () => {
    if (playerName.trim().length >= 2) {
      setStep('civilization');
    }
  };

  const handleCivSelect = (civ: Civilization) => {
    setSelectedCiv(civ);
  };

  const handleStartGame = async () => {
    if (selectedCiv && playerName.trim()) {
      await initializeGame(playerName.trim(), selectedCiv);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#2d1f24', '#1a1216']} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {step === 'name' && (
            <Animated.View entering={FadeIn} style={styles.stepContainer}>
              <View style={styles.logoContainer}>
                <Crown size={80} color="#d4af37" />
              </View>
              <Text style={styles.title}>EmpireVerse</Text>
              <Text style={styles.subtitle}>Dynasty of Civilizations</Text>

              <Animated.View entering={SlideInUp.delay(300)} style={styles.formContainer}>
                <Text style={styles.label}>Enter your ruler's name</Text>
                <TextInput
                  style={styles.input}
                  value={playerName}
                  onChangeText={setPlayerName}
                  placeholder="Kingdom Ruler"
                  placeholderTextColor="#8b7355"
                  maxLength={20}
                  autoCapitalize="words"
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    playerName.trim().length < 2 && styles.buttonDisabled,
                  ]}
                  onPress={handleNameSubmit}
                  disabled={playerName.trim().length < 2}
                >
                  <LinearGradient
                    colors={playerName.trim().length >= 2 ? ['#d4af37', '#b8860b'] : ['#3d2a2e', '#2d1f24']}
                    style={styles.buttonGradient}
                  >
                    <Text style={[
                      styles.buttonText,
                      playerName.trim().length < 2 && styles.buttonTextDisabled,
                    ]}>
                      Next
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>
          )}

          {step === 'civilization' && (
            <Animated.View entering={FadeIn} style={styles.stepContainer}>
              <TouchableOpacity style={styles.backButton} onPress={() => setStep('name')}>
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>

              <Text style={styles.title}>Choose Your Civilization</Text>
              <Text style={styles.subtitle}>Each civilization has unique bonuses</Text>

              <View style={styles.civGrid}>
                {(Object.entries(CIVILIZATIONS) as [Civilization, typeof CIVILIZATIONS.roman][]).map(([key, civ], index) => {
                  const Icon = CIV_ICONS[key];
                  const colors = CIV_COLORS[key];
                  const isSelected = selectedCiv === key;

                  return (
                    <Animated.View
                      key={key}
                      entering={SlideInUp.delay(100 + index * 100)}
                    >
                      <TouchableOpacity
                        style={[
                          styles.civCard,
                          isSelected && {
                            borderColor: '#d4af37',
                            borderWidth: 2,
                          },
                        ]}
                        onPress={() => handleCivSelect(key)}
                      >
                        <LinearGradient
                          colors={isSelected ? [colors.primary, colors.secondary] : ['#3d2a2e', '#2d1f24']}
                          style={styles.civGradient}
                        >
                          <Icon size={40} color={isSelected ? '#fff' : '#d4af37'} />
                          <Text style={styles.civName}>{civ.name}</Text>
                          <Text style={styles.civDescription}>{civ.description}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })}
              </View>

              {selectedCiv && (
                <Animated.View entering={FadeIn}>
                  <TouchableOpacity
                    style={styles.startButton}
                    onPress={handleStartGame}
                    disabled={isLoading}
                  >
                    <LinearGradient
                      colors={['#d4af37', '#b8860b']}
                      style={styles.startButtonGradient}
                    >
                      <Text style={styles.startButtonText}>
                        {isLoading ? 'Creating Empire...' : 'Begin Your Reign'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              )}
            </Animated.View>
          )}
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
    flexGrow: 1,
    padding: 24,
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 20,
  },
  title: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 40,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 18,
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 40,
  },
  formContainer: {
    width: '100%',
    gap: 16,
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(61, 42, 46, 0.6)',
    borderWidth: 1,
    borderColor: '#3d2a2e',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 18,
    fontFamily: 'Cinzel-Regular',
    color: '#fff',
    textAlign: 'center',
  },
  button: {
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 18,
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  buttonTextDisabled: {
    color: '#8b7355',
  },
  backButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    padding: 10,
  },
  backText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#d4af37',
  },
  civGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 20,
    marginBottom: 24,
    justifyContent: 'center',
  },
  civCard: {
    width: (width - 72) / 2,
    borderRadius: 16,
    overflow: 'hidden',
  },
  civGradient: {
    padding: 20,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'center',
  },
  civName: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 16,
    color: '#fff',
    marginTop: 12,
    textAlign: 'center',
  },
  civDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#8b7355',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 16,
  },
  startButton: {
    marginTop: 20,
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
  },
  startButtonGradient: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  startButtonText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: 20,
    color: '#fff',
  },
});
