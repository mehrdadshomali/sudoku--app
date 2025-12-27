import React, { memo, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';
import { Difficulty } from '../types';
import * as Haptics from 'expo-haptics';

interface CompletionModalProps {
  onNewGame: () => void;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Kolay',
  medium: 'Orta',
  hard: 'Zor',
  expert: 'Uzman',
};

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const CompletionModalComponent: React.FC<CompletionModalProps> = ({
  onNewGame,
}) => {
  const { isComplete, difficulty, elapsedTime, errorsCount, hintsUsed, stats } =
    useGameStore();
  const { theme } = useThemeStore();
  const { colors } = theme;

  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const bestTime = stats.bestTimes[difficulty];
  const isNewRecord = bestTime === elapsedTime;

  useEffect(() => {
    if (isComplete) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.5);
      opacityAnim.setValue(0);
    }
  }, [isComplete]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 24,
        },
        container: {
          backgroundColor: colors.surface,
          borderRadius: 28,
          width: '100%',
          maxWidth: 340,
          overflow: 'hidden',
        },
        header: {
          padding: 32,
          alignItems: 'center',
        },
        confetti: {
          fontSize: 64,
          marginBottom: 16,
        },
        title: {
          fontSize: 28,
          fontWeight: '800',
          color: '#FFFFFF',
          marginBottom: 4,
        },
        subtitle: {
          fontSize: 15,
          color: 'rgba(255,255,255,0.8)',
        },
        content: {
          padding: 24,
        },
        statsGrid: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        },
        statCard: {
          flex: 1,
          minWidth: '45%',
          backgroundColor: colors.surfaceVariant,
          borderRadius: 16,
          padding: 16,
          alignItems: 'center',
        },
        statIcon: {
          fontSize: 24,
          marginBottom: 8,
        },
        statValue: {
          fontSize: 22,
          fontWeight: '800',
          color: colors.textPrimary,
          marginBottom: 4,
        },
        statLabel: {
          fontSize: 12,
          color: colors.textSecondary,
          fontWeight: '500',
        },
        recordBadge: {
          position: 'absolute',
          top: -8,
          right: -8,
          backgroundColor: '#F59E0B',
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 8,
        },
        recordText: {
          fontSize: 9,
          fontWeight: '800',
          color: '#FFFFFF',
        },
        streakContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceVariant,
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: 16,
          gap: 8,
        },
        streakIcon: {
          fontSize: 20,
        },
        streakText: {
          fontSize: 15,
          fontWeight: '600',
          color: colors.textPrimary,
        },
        streakValue: {
          fontWeight: '800',
          color: colors.primary,
        },
        buttonContainer: {
          padding: 20,
        },
        button: {
          borderRadius: 16,
          overflow: 'hidden',
        },
        buttonInner: {
          paddingVertical: 16,
          alignItems: 'center',
        },
        buttonText: {
          fontSize: 17,
          fontWeight: '700',
          color: '#FFFFFF',
        },
      }),
    [colors]
  );

  if (!isComplete) return null;

  return (
    <Modal visible={isComplete} transparent animationType="none">
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <Animated.View
          style={[
            styles.container,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <LinearGradient
            colors={['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <Text style={styles.confetti}>🎉</Text>
            <Text style={styles.title}>Tebrikler!</Text>
            <Text style={styles.subtitle}>
              {DIFFICULTY_LABELS[difficulty]} seviyeyi tamamladın
            </Text>
          </LinearGradient>

          <View style={styles.content}>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>⏱️</Text>
                <Text style={styles.statValue}>{formatTime(elapsedTime)}</Text>
                <Text style={styles.statLabel}>Süre</Text>
                {isNewRecord && (
                  <View style={styles.recordBadge}>
                    <Text style={styles.recordText}>YENİ REKOR!</Text>
                  </View>
                )}
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>❌</Text>
                <Text style={styles.statValue}>{errorsCount}</Text>
                <Text style={styles.statLabel}>Hata</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>💡</Text>
                <Text style={styles.statValue}>{hintsUsed}</Text>
                <Text style={styles.statLabel}>İpucu</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>🏆</Text>
                <Text style={styles.statValue}>{stats.gamesWon}</Text>
                <Text style={styles.statLabel}>Toplam Galibiyet</Text>
              </View>
            </View>

            <View style={styles.streakContainer}>
              <Text style={styles.streakIcon}>🔥</Text>
              <Text style={styles.streakText}>
                Galibiyet Serisi: <Text style={styles.streakValue}>{stats.currentStreak}</Text>
              </Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.button}
            >
              <TouchableOpacity style={styles.buttonInner} onPress={onNewGame} activeOpacity={0.8}>
                <Text style={styles.buttonText}>Yeni Oyun</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export const CompletionModal = memo(CompletionModalComponent);
