/**
 * =============================================================================
 * RAKAM SEÇİM PANELİ (NUMBER PAD)
 * =============================================================================
 * 1-9 arası rakamları seçmek için kullanılan panel.
 * Her rakam için kalan kullanım sayısını gösterir.
 * 
 * Özellikler:
 * - Giriş moduna göre davranış (digit-first / cell-first)
 * - Tamamlanan rakamlar devre dışı
 * - Haptic feedback
 * - Kalan rakam sayısı badge'i
 */

import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';
import * as Haptics from 'expo-haptics';

// -----------------------------------------------------------------------------
// NUMBER PAD BİLEŞENİ
// -----------------------------------------------------------------------------

const NumberPadComponent: React.FC = () => {
  // ----- STORE HOOK'LARI -----
  const {
    board,            // Oyun tahtası (rakam sayımı için)
    selectedDigit,    // Seçili rakam (digit-first modda)
    inputMode,        // Giriş modu
    isNotesMode,      // Not modu aktif mi?
    selectDigit,      // Rakam seçim fonksiyonu
    placeNumber,      // Rakam yerleştirme fonksiyonu
    toggleNote,       // Not toggle fonksiyonu
  } = useGameStore();
  
  const { theme } = useThemeStore();
  const { colors } = theme;

  // ----- RAKAM SAYIMI -----
  // Her rakamın tahtada kaç kez kullanıldığını hesapla
  const numberCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    
    // Başlangıç değerleri
    for (let i = 1; i <= 9; i++) {
      counts[i] = 0;
    }
    
    // Tahtadaki her hücreyi say
    board.forEach((row) => {
      row.forEach((cell) => {
        if (cell.value !== 0) {
          counts[cell.value]++;
        }
      });
    });
    
    return counts;
  }, [board]);

  // ----- RAKAM TIKLAMA HANDLER'I -----
  const handleNumberPress = useCallback(
    (num: number) => {
      // Dokunsal geri bildirim
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      if (inputMode === 'digit-first') {
        // Digit-first mod: Rakamı seç (sonra hücreye tıklanacak)
        selectDigit(num);
      } else {
        // Cell-first mod: Seçili hücreye rakamı yerleştir
        if (isNotesMode) {
          toggleNote(num);  // Not modunda not ekle/çıkar
        } else {
          placeNumber(num); // Normal modda değer yerleştir
        }
      }
    },
    [inputMode, isNotesMode, selectDigit, placeNumber, toggleNote]
  );

  // ----- STİLLER -----
  const styles = useMemo(
    () =>
      StyleSheet.create({
        // Ana container - yatay düzen
        container: {
          flexDirection: 'row',
          justifyContent: 'center',
          paddingHorizontal: 8,
          gap: 6,  // Butonlar arası boşluk
        },
        // Tek buton
        button: {
          width: 36,
          height: 52,
          borderRadius: 12,
          justifyContent: 'center',
          alignItems: 'center',
          // Gölge efekti
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 1,
          shadowRadius: 4,
          elevation: 3,
        },
        // Rakam metni
        buttonText: {
          fontSize: 22,
          fontWeight: '600',
        },
        // Kalan sayı badge'i
        countBadge: {
          position: 'absolute',
          top: 4,
          right: 4,
          minWidth: 14,
          height: 14,
          borderRadius: 7,
          justifyContent: 'center',
          alignItems: 'center',
        },
        // Badge metni
        countText: {
          fontSize: 9,
          fontWeight: '700',
        },
      }),
    [colors]
  );

  // ----- RENDER -----
  return (
    <View style={styles.container}>
      {/* 1-9 arası her rakam için buton */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
        // Kalan kullanım sayısı (9 - kullanılan)
        const remaining = 9 - numberCounts[num];
        // Tamamlandı mı? (9 kez kullanıldı)
        const isComplete = remaining === 0;
        // Bu rakam seçili mi? (digit-first modda)
        const isSelected = inputMode === 'digit-first' && selectedDigit === num;
        
        return (
          <TouchableOpacity
            key={num}
            style={[
              styles.button,
              {
                // Seçili ise primary renk, değilse normal
                backgroundColor: isSelected
                  ? colors.primary
                  : colors.buttonBackground,
                // Tamamlandıysa soluk göster
                opacity: isComplete ? 0.35 : 1,
              },
            ]}
            onPress={() => handleNumberPress(num)}
            disabled={isComplete}  // Tamamlanan rakamlar tıklanamaz
            activeOpacity={0.7}
          >
            {/* Rakam */}
            <Text
              style={[
                styles.buttonText,
                {
                  color: isSelected ? colors.buttonTextActive : colors.textPrimary,
                },
              ]}
            >
              {num}
            </Text>
            
            {/* Kalan sayı badge'i (tamamlanmadıysa göster) */}
            {!isComplete && (
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: isSelected
                      ? 'rgba(255,255,255,0.25)'  // Seçiliyse yarı saydam beyaz
                      : colors.surfaceVariant,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    {
                      color: isSelected
                        ? colors.buttonTextActive
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {remaining}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// -----------------------------------------------------------------------------
// EXPORT
// -----------------------------------------------------------------------------

export const NumberPad = memo(NumberPadComponent);
