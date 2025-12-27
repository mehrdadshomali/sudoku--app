/**
 * =============================================================================
 * HEADER BİLEŞENİ
 * =============================================================================
 * Üst bilgi çubuğu - zorluk seviyesi, süre ve istatistikleri gösterir.
 */

import React, { memo, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Timer } from './Timer';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';
import { Difficulty } from '../types';

// Zorluk seviyesi renk ve etiket konfigürasyonu
const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string }> = {
  easy: { label: 'Kolay', color: '#10B981' },    // Yeşil
  medium: { label: 'Orta', color: '#3B82F6' },   // Mavi
  hard: { label: 'Zor', color: '#F59E0B' },      // Turuncu
  expert: { label: 'Uzman', color: '#EF4444' },  // Kırmızı
};

interface HeaderProps {
  onMenuPress: () => void;      // Menü butonu tıklaması
  onSettingsPress: () => void;  // Ayarlar butonu tıklaması
}

const HeaderComponent: React.FC<HeaderProps> = ({ onMenuPress, onSettingsPress }) => {
  const { difficulty, errorsCount, hintsUsed } = useGameStore();
  const { theme } = useThemeStore();
  const { colors } = theme;
  const diffConfig = DIFFICULTY_CONFIG[difficulty];

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
        leftSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
        menuButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.buttonBackground, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
        menuIcon: { fontSize: 18, color: colors.textPrimary },
        difficultyBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
        difficultyText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
        centerSection: { alignItems: 'center', flex: 1 },
        statsRow: { flexDirection: 'row', marginTop: 4, gap: 16 },
        statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
        statIcon: { fontSize: 12 },
        statText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
        rightSection: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end' },
        settingsButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.buttonBackground, justifyContent: 'center', alignItems: 'center' },
        settingsIcon: { fontSize: 18, color: colors.textPrimary },
      }),
    [colors]
  );

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <TouchableOpacity style={styles.menuButton} onPress={onMenuPress}>
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
        <View style={[styles.difficultyBadge, { backgroundColor: diffConfig.color }]}>
          <Text style={styles.difficultyText}>{diffConfig.label}</Text>
        </View>
      </View>
      <View style={styles.centerSection}>
        <Timer />
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>❌</Text>
            <Text style={[styles.statText, errorsCount > 0 && { color: colors.error }]}>{errorsCount}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>💡</Text>
            <Text style={styles.statText}>{hintsUsed}</Text>
          </View>
        </View>
      </View>
      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.settingsButton} onPress={onSettingsPress}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const Header = memo(HeaderComponent);
