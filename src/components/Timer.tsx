/**
 * =============================================================================
 * ZAMANLAYICI BİLEŞENİ (TIMER)
 * =============================================================================
 * Oyun süresini gösterir ve duraklatma özelliği sağlar.
 * Her saniye güncellenir.
 */

import React, { memo, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';

/**
 * Saniyeyi MM:SS formatına çevirir
 * @param seconds - Toplam saniye
 * @returns Formatlanmış süre string'i
 */
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const TimerComponent: React.FC = () => {
  // Store hook'ları
  const { elapsedTime, isPaused, isComplete, updateTimer, togglePause } = useGameStore();
  const { theme } = useThemeStore();
  const { colors } = theme;

  // Her saniye timer'ı güncelle
  useEffect(() => {
    // Oyun tamamlandıysa timer'ı durdur
    if (isComplete) return;
    
    // 1 saniye aralıklarla updateTimer çağır
    const interval = setInterval(() => {
      updateTimer();
    }, 1000);

    // Cleanup: Component unmount olduğunda interval'i temizle
    return () => clearInterval(interval);
  }, [updateTimer, isComplete]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceVariant, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, gap: 8 },
        timeText: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, fontVariant: ['tabular-nums'], letterSpacing: 1 },
        pauseButton: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.buttonBackground, justifyContent: 'center', alignItems: 'center' },
        pauseIcon: { fontSize: 12, color: colors.textSecondary },
      }),
    [colors]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.timeText}>{formatTime(elapsedTime)}</Text>
      <TouchableOpacity style={styles.pauseButton} onPress={togglePause}>
        <Text style={styles.pauseIcon}>{isPaused ? '▶' : '⏸'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export const Timer = memo(TimerComponent);
