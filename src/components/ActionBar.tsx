/**
 * =============================================================================
 * AKSİYON ÇUBUĞU (ACTION BAR)
 * =============================================================================
 * Oyun kontrol butonlarını içeren çubuk.
 * 
 * Butonlar:
 * - Geri (Undo): Son hamleyi geri al
 * - İleri (Redo): Geri alınan hamleyi yeniden uygula
 * - Sil: Seçili hücreyi temizle
 * - Not: Not modunu aç/kapat
 * - İpucu: Akıllı ipucu iste
 */

import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';
import * as Haptics from 'expo-haptics';

// -----------------------------------------------------------------------------
// AKSİYON BUTONU BİLEŞENİ
// -----------------------------------------------------------------------------

interface ActionButtonProps {
  icon: string;           // Buton ikonu (emoji)
  label: string;          // Buton etiketi
  onPress: () => void;    // Tıklama handler'ı
  isActive?: boolean;     // Aktif durum (not modu için)
  disabled?: boolean;     // Devre dışı durumu
  badge?: number;         // Badge sayısı (opsiyonel)
}

/**
 * Tek bir aksiyon butonu
 */
const ActionButton: React.FC<ActionButtonProps> = memo(
  ({ icon, label, onPress, isActive, disabled, badge }) => {
    const { theme } = useThemeStore();
    const { colors } = theme;

    // Tıklama handler'ı - haptic feedback ile
    const handlePress = useCallback(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }, [onPress]);

    return (
      <TouchableOpacity
        style={[
          styles.actionButton,
          {
            // Aktif ise primary renk
            backgroundColor: isActive
              ? colors.primary
              : colors.buttonBackground,
            // Devre dışı ise soluk
            opacity: disabled ? 0.4 : 1,
            shadowColor: colors.shadow,
          },
        ]}
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.7}
      >
        {/* İkon */}
        <Text
          style={[
            styles.actionIcon,
            { color: isActive ? colors.buttonTextActive : colors.textPrimary },
          ]}
        >
          {icon}
        </Text>
        
        {/* Etiket */}
        <Text
          style={[
            styles.actionLabel,
            { color: isActive ? colors.buttonTextActive : colors.textSecondary },
          ]}
        >
          {label}
        </Text>
        
        {/* Badge (varsa) */}
        {badge !== undefined && badge > 0 && (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }
);

// -----------------------------------------------------------------------------
// AKSİYON ÇUBUĞU BİLEŞENİ
// -----------------------------------------------------------------------------

const ActionBarComponent: React.FC = () => {
  // Store hook'ları
  const {
    isNotesMode,      // Not modu aktif mi?
    undoStack,        // Geri alma yığını
    redoStack,        // İleri alma yığını
    toggleNotesMode,  // Not modunu toggle et
    undo,             // Geri al
    redo,             // İleri al
    clearCell,        // Hücreyi temizle
    getHintAction,    // İpucu iste
  } = useGameStore();

  return (
    <View style={styles.container}>
      {/* Geri Al butonu */}
      <ActionButton
        icon="↩︎"
        label="Geri"
        onPress={undo}
        disabled={undoStack.length === 0}  // Geçmiş boşsa devre dışı
      />
      
      {/* İleri Al butonu */}
      <ActionButton
        icon="↪︎"
        label="İleri"
        onPress={redo}
        disabled={redoStack.length === 0}  // Redo yığını boşsa devre dışı
      />
      
      {/* Sil butonu */}
      <ActionButton 
        icon="⌫" 
        label="Sil" 
        onPress={clearCell} 
      />
      
      {/* Not Modu butonu */}
      <ActionButton
        icon="✏️"
        label="Not"
        onPress={toggleNotesMode}
        isActive={isNotesMode}  // Aktifse vurgulu göster
      />
      
      {/* İpucu butonu */}
      <ActionButton 
        icon="💡" 
        label="İpucu" 
        onPress={getHintAction} 
      />
    </View>
  );
};

// -----------------------------------------------------------------------------
// STİLLER
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  // Ana container
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 8,  // Butonlar arası boşluk
  },
  // Tek buton
  actionButton: {
    width: 60,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    // Gölge
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
  },
  // İkon
  actionIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  // Etiket
  actionLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  // Badge
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Badge metni
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

// -----------------------------------------------------------------------------
// EXPORT
// -----------------------------------------------------------------------------

export const ActionBar = memo(ActionBarComponent);
