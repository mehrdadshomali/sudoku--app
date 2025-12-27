import React, { memo, useMemo } from 'react';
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

const HintModalComponent: React.FC = () => {
  const { currentHint, applyHint, clearHint } = useGameStore();
  const { theme } = useThemeStore();
  const { colors } = theme;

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
          borderRadius: 24,
          width: '100%',
          maxWidth: 340,
          overflow: 'hidden',
        },
        header: {
          padding: 20,
          alignItems: 'center',
        },
        headerIcon: {
          fontSize: 40,
          marginBottom: 8,
        },
        title: {
          fontSize: 20,
          fontWeight: '700',
          color: '#FFFFFF',
        },
        content: {
          padding: 24,
        },
        techniqueContainer: {
          backgroundColor: colors.surfaceVariant,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
          alignSelf: 'flex-start',
          marginBottom: 16,
        },
        technique: {
          fontSize: 13,
          fontWeight: '700',
          color: colors.primary,
        },
        explanation: {
          fontSize: 15,
          color: colors.textSecondary,
          lineHeight: 22,
          marginBottom: 24,
        },
        resultContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surfaceVariant,
          padding: 16,
          borderRadius: 16,
        },
        valueBox: {
          width: 56,
          height: 56,
          borderRadius: 14,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 16,
        },
        valueText: {
          fontSize: 28,
          fontWeight: '800',
          color: '#FFFFFF',
        },
        positionInfo: {
          flex: 1,
        },
        positionLabel: {
          fontSize: 12,
          color: colors.textSecondary,
          marginBottom: 4,
        },
        positionValue: {
          fontSize: 16,
          fontWeight: '600',
          color: colors.textPrimary,
        },
        buttonRow: {
          flexDirection: 'row',
          padding: 20,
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
        applyButton: {
          overflow: 'hidden',
        },
        buttonText: {
          fontSize: 15,
          fontWeight: '700',
        },
        cancelText: {
          color: colors.buttonText,
        },
        applyText: {
          color: '#FFFFFF',
        },
      }),
    [colors]
  );

  if (!currentHint) return null;

  return (
    <Modal
      visible={!!currentHint}
      transparent
      animationType="fade"
      onRequestClose={clearHint}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <LinearGradient
            colors={['#F59E0B', '#EF4444']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <Text style={styles.headerIcon}>💡</Text>
            <Text style={styles.title}>İpucu</Text>
          </LinearGradient>

          <View style={styles.content}>
            <View style={styles.techniqueContainer}>
              <Text style={styles.technique}>{currentHint.technique}</Text>
            </View>
            
            <Text style={styles.explanation}>{currentHint.explanation}</Text>

            <View style={styles.resultContainer}>
              <LinearGradient
                colors={[colors.gradientStart, colors.gradientEnd]}
                style={styles.valueBox}
              >
                <Text style={styles.valueText}>{currentHint.value}</Text>
              </LinearGradient>
              <View style={styles.positionInfo}>
                <Text style={styles.positionLabel}>Konum</Text>
                <Text style={styles.positionValue}>
                  Satır {currentHint.position.row + 1}, Sütun {currentHint.position.col + 1}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={clearHint}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonText, styles.cancelText]}>Kapat</Text>
            </TouchableOpacity>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.button, styles.applyButton]}
            >
              <TouchableOpacity
                style={{ width: '100%', alignItems: 'center', paddingVertical: 14 }}
                onPress={applyHint}
                activeOpacity={0.8}
              >
                <Text style={[styles.buttonText, styles.applyText]}>Uygula</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const HintModal = memo(HintModalComponent);
