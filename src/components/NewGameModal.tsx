import React, { memo, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';
import { Difficulty } from '../types';

interface NewGameModalProps {
  visible: boolean;
  onClose: () => void;
}

const DIFFICULTIES: { 
  key: Difficulty; 
  label: string; 
  description: string;
  icon: string;
  color: string;
}[] = [
  { key: 'easy', label: 'Kolay', description: 'Başlangıç için ideal', icon: '🌱', color: '#10B981' },
  { key: 'medium', label: 'Orta', description: 'Dengeli zorluk', icon: '🎯', color: '#3B82F6' },
  { key: 'hard', label: 'Zor', description: 'Deneyimli oyuncular için', icon: '🔥', color: '#F59E0B' },
  { key: 'expert', label: 'Uzman', description: 'Gerçek bir meydan okuma', icon: '💎', color: '#EF4444' },
];

const NewGameModalComponent: React.FC<NewGameModalProps> = ({
  visible,
  onClose,
}) => {
  const { newGame, stats } = useGameStore();
  const { theme } = useThemeStore();
  const { colors } = theme;
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');

  const handleStartGame = () => {
    newGame(selectedDifficulty);
    onClose();
  };

  const formatBestTime = (seconds: number | null): string => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        },
        container: {
          backgroundColor: colors.surface,
          borderRadius: 24,
          width: '100%',
          maxWidth: 360,
          overflow: 'hidden',
        },
        header: {
          padding: 24,
          alignItems: 'center',
        },
        headerIcon: {
          fontSize: 48,
          marginBottom: 12,
        },
        title: {
          fontSize: 24,
          fontWeight: '800',
          color: '#FFFFFF',
          marginBottom: 4,
        },
        subtitle: {
          fontSize: 14,
          color: 'rgba(255,255,255,0.7)',
        },
        content: {
          padding: 20,
        },
        difficultyOption: {
          flexDirection: 'row',
          alignItems: 'center',
          padding: 14,
          borderRadius: 16,
          marginBottom: 10,
          borderWidth: 2,
        },
        iconContainer: {
          width: 44,
          height: 44,
          borderRadius: 12,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 14,
        },
        optionIcon: {
          fontSize: 22,
        },
        optionContent: {
          flex: 1,
        },
        optionLabel: {
          fontSize: 16,
          fontWeight: '700',
          marginBottom: 2,
        },
        optionDescription: {
          fontSize: 12,
          color: colors.textSecondary,
        },
        bestTime: {
          alignItems: 'flex-end',
        },
        bestTimeLabel: {
          fontSize: 10,
          color: colors.textSecondary,
          marginBottom: 2,
        },
        bestTimeValue: {
          fontSize: 14,
          fontWeight: '700',
          color: colors.textPrimary,
        },
        buttonRow: {
          flexDirection: 'row',
          padding: 20,
          paddingTop: 10,
          gap: 12,
        },
        button: {
          flex: 1,
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
        },
        cancelButton: {
          backgroundColor: colors.buttonBackground,
        },
        startButton: {
          overflow: 'hidden',
        },
        buttonText: {
          fontSize: 15,
          fontWeight: '700',
        },
        cancelText: {
          color: colors.buttonText,
        },
        startText: {
          color: '#FFFFFF',
        },
      }),
    [colors]
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <Text style={styles.headerIcon}>🎮</Text>
            <Text style={styles.title}>Yeni Oyun</Text>
            <Text style={styles.subtitle}>Zorluk seviyeni seç</Text>
          </LinearGradient>

          <View style={styles.content}>
            {DIFFICULTIES.map(({ key, label, description, icon, color }) => {
              const isSelected = selectedDifficulty === key;
              const bestTime = stats.bestTimes[key];
              
              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.difficultyOption,
                    {
                      backgroundColor: isSelected
                        ? `${color}15`
                        : colors.buttonBackground,
                      borderColor: isSelected ? color : 'transparent',
                    },
                  ]}
                  onPress={() => setSelectedDifficulty(key)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
                    <Text style={styles.optionIcon}>{icon}</Text>
                  </View>
                  <View style={styles.optionContent}>
                    <Text style={[styles.optionLabel, { color: isSelected ? color : colors.textPrimary }]}>
                      {label}
                    </Text>
                    <Text style={styles.optionDescription}>{description}</Text>
                  </View>
                  <View style={styles.bestTime}>
                    <Text style={styles.bestTimeLabel}>En İyi</Text>
                    <Text style={styles.bestTimeValue}>{formatBestTime(bestTime)}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonText, styles.cancelText]}>İptal</Text>
            </TouchableOpacity>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.button, styles.startButton]}
            >
              <TouchableOpacity
                style={{ width: '100%', alignItems: 'center', paddingVertical: 14 }}
                onPress={handleStartGame}
                activeOpacity={0.8}
              >
                <Text style={[styles.buttonText, styles.startText]}>Başla</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const NewGameModal = memo(NewGameModalComponent);
