import React, { memo, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface SettingRowProps {
  icon: string;
  label: string;
  description?: string;
  value: boolean;
  onToggle: () => void;
}

const SettingRow: React.FC<SettingRowProps> = memo(
  ({ icon, label, description, value, onToggle }) => {
    const { theme } = useThemeStore();
    const { colors } = theme;

    return (
      <View style={[settingRowStyles.container, { borderBottomColor: colors.cellBorder }]}>
        <View style={[settingRowStyles.iconContainer, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={settingRowStyles.icon}>{icon}</Text>
        </View>
        <View style={settingRowStyles.textContainer}>
          <Text style={[settingRowStyles.label, { color: colors.textPrimary }]}>
            {label}
          </Text>
          {description && (
            <Text style={[settingRowStyles.description, { color: colors.textSecondary }]}>
              {description}
            </Text>
          )}
        </View>
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: colors.cellBorder, true: colors.primary }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={colors.cellBorder}
        />
      </View>
    );
  }
);

const settingRowStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  icon: {
    fontSize: 18,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    fontSize: 12,
    marginTop: 2,
  },
});

const SettingsModalComponent: React.FC<SettingsModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    inputMode,
    showErrors,
    autoRemoveNotes,
    highlightSameNumbers,
    highlightRowCol,
    setInputMode,
    toggleShowErrors,
    toggleAutoRemoveNotes,
    toggleHighlightSameNumbers,
    toggleHighlightRowCol,
    autoFillNotes,
  } = useGameStore();

  const { theme, mode, toggleTheme } = useThemeStore();
  const { colors } = theme;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'flex-end',
        },
        container: {
          backgroundColor: colors.surface,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          maxHeight: '85%',
        },
        handle: {
          width: 40,
          height: 4,
          backgroundColor: colors.cellBorder,
          borderRadius: 2,
          alignSelf: 'center',
          marginTop: 12,
        },
        header: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 20,
        },
        title: {
          fontSize: 22,
          fontWeight: '800',
          color: colors.textPrimary,
        },
        closeButton: {
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: colors.buttonBackground,
          justifyContent: 'center',
          alignItems: 'center',
        },
        closeText: {
          fontSize: 18,
          color: colors.textSecondary,
        },
        content: {
          paddingHorizontal: 20,
          paddingBottom: 40,
        },
        sectionTitle: {
          fontSize: 12,
          fontWeight: '700',
          color: colors.textSecondary,
          textTransform: 'uppercase',
          letterSpacing: 1,
          marginTop: 20,
          marginBottom: 12,
        },
        inputModeContainer: {
          flexDirection: 'row',
          backgroundColor: colors.surfaceVariant,
          borderRadius: 14,
          padding: 4,
        },
        inputModeButton: {
          flex: 1,
          paddingVertical: 12,
          borderRadius: 10,
          alignItems: 'center',
        },
        inputModeText: {
          fontSize: 13,
          fontWeight: '600',
        },
        actionButton: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 14,
          borderRadius: 14,
          marginTop: 12,
          gap: 8,
        },
        actionButtonText: {
          fontSize: 14,
          fontWeight: '700',
          color: '#FFFFFF',
        },
      }),
    [colors]
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.handle} />
          
          <View style={styles.header}>
            <Text style={styles.title}>Ayarlar</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Görünüm</Text>
            <SettingRow
              icon="🌙"
              label="Karanlık Tema"
              description="Göz yorgunluğunu azaltır"
              value={mode === 'dark'}
              onToggle={toggleTheme}
            />

            <Text style={styles.sectionTitle}>Giriş Modu</Text>
            <View style={styles.inputModeContainer}>
              <TouchableOpacity
                style={[
                  styles.inputModeButton,
                  {
                    backgroundColor:
                      inputMode === 'cell-first' ? colors.primary : 'transparent',
                  },
                ]}
                onPress={() => setInputMode('cell-first')}
              >
                <Text
                  style={[
                    styles.inputModeText,
                    {
                      color:
                        inputMode === 'cell-first' ? '#FFFFFF' : colors.textSecondary,
                    },
                  ]}
                >
                  Hücre → Rakam
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.inputModeButton,
                  {
                    backgroundColor:
                      inputMode === 'digit-first' ? colors.primary : 'transparent',
                  },
                ]}
                onPress={() => setInputMode('digit-first')}
              >
                <Text
                  style={[
                    styles.inputModeText,
                    {
                      color:
                        inputMode === 'digit-first' ? '#FFFFFF' : colors.textSecondary,
                    },
                  ]}
                >
                  Rakam → Hücre
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Oyun Yardımcıları</Text>
            <SettingRow
              icon="❌"
              label="Hataları Göster"
              description="Yanlış girişleri anında işaretle"
              value={showErrors}
              onToggle={toggleShowErrors}
            />
            <SettingRow
              icon="✏️"
              label="Notları Otomatik Güncelle"
              description="Rakam yerleştirildiğinde notları temizle"
              value={autoRemoveNotes}
              onToggle={toggleAutoRemoveNotes}
            />
            <SettingRow
              icon="🔢"
              label="Aynı Rakamları Vurgula"
              description="Seçili rakamın tüm konumlarını göster"
              value={highlightSameNumbers}
              onToggle={toggleHighlightSameNumbers}
            />
            <SettingRow
              icon="📍"
              label="Satır/Sütun Vurgulama"
              description="Seçili hücrenin satır ve sütununu vurgula"
              value={highlightRowCol}
              onToggle={toggleHighlightRowCol}
            />

            <Text style={styles.sectionTitle}>Araçlar</Text>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.actionButton}
            >
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                onPress={autoFillNotes}
              >
                <Text style={{ fontSize: 16 }}>✏️</Text>
                <Text style={styles.actionButtonText}>Tüm Notları Otomatik Doldur</Text>
              </TouchableOpacity>
            </LinearGradient>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export const SettingsModal = memo(SettingsModalComponent);
