/**
 * =============================================================================
 * HÜCRE BİLEŞENİ (CELL)
 * =============================================================================
 * Sudoku grid'indeki tek bir hücreyi temsil eder.
 * Performans için React.memo ile sarılmıştır.
 * 
 * Özellikler:
 * - Değer gösterimi (1-9)
 * - Not gösterimi (3x3 mini grid)
 * - Seçim, vurgulama ve hata durumları
 * - Dokunma etkileşimi
 */

import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Cell as CellType, Position } from '../types';
import { useThemeStore } from '../store/themeStore';
import { ColorTheme } from '../theme';

// -----------------------------------------------------------------------------
// PROP TİPLERİ
// -----------------------------------------------------------------------------

interface CellProps {
  cell: CellType;              // Hücre verisi (değer, notlar, durum)
  position: Position;          // Hücre konumu (row, col)
  isSelected: boolean;         // Bu hücre seçili mi?
  isHighlighted: boolean;      // Satır/sütun/kutu vurgusu
  isSameNumber: boolean;       // Aynı rakam vurgusu
  isHinted: boolean;           // İpucu gösteriliyor mu?
  onPress: (position: Position) => void;  // Tıklama callback'i
}

// -----------------------------------------------------------------------------
// HÜCRE BİLEŞENİ
// -----------------------------------------------------------------------------

const CellComponent: React.FC<CellProps> = ({
  cell,
  position,
  isSelected,
  isHighlighted,
  isSameNumber,
  isHinted,
  onPress,
}) => {
  // Tema hook'u
  const { theme } = useThemeStore();
  const { colors } = theme;

  // Tıklama handler'ı - useCallback ile memoize edilmiş
  const handlePress = useCallback(() => {
    onPress(position);
  }, [onPress, position]);

  // ----- ARKA PLAN RENGİ HESAPLAMA -----
  // Öncelik sırası: seçili > ipucu > hata > aynı rakam > vurgulu > orijinal > normal
  const backgroundColor = useMemo(() => {
    if (isSelected) return colors.cellBackgroundSelected;
    if (isHinted) return colors.cellBackgroundHint;
    if (cell.isError) return colors.cellBackgroundError;
    if (isSameNumber) return colors.cellBackgroundSameNumber;
    if (isHighlighted) return colors.cellBackgroundHighlight;
    if (cell.isOriginal) return colors.cellBackgroundOriginal;
    return colors.cellBackground;
  }, [isSelected, isHinted, cell.isError, isSameNumber, isHighlighted, cell.isOriginal, colors]);

  // ----- METİN RENGİ HESAPLAMA -----
  // Hata > orijinal > kullanıcı girişi
  const textColor = useMemo(() => {
    if (cell.isError) return colors.textError;
    if (cell.isOriginal) return colors.textOriginal;
    return colors.textUser;
  }, [cell.isError, cell.isOriginal, colors]);

  // Stil objesi - tema değiştiğinde yeniden oluşturulur
  const styles = useMemo(() => createStyles(colors), [colors]);

  // ----- 3x3 KUTU KENARLIKLARI -----
  // Her 3. hücrede kalın çizgi (Sudoku kutu ayrımı)
  const isBoxBorderRight = (position.col + 1) % 3 === 0 && position.col !== 8;
  const isBoxBorderBottom = (position.row + 1) % 3 === 0 && position.row !== 8;

  // ----- NOT RENDER FONKSİYONU -----
  // 3x3 mini grid olarak notları gösterir
  const renderNotes = () => {
    const notes = Array.from(cell.notes).sort();
    return (
      <View style={styles.notesContainer}>
        {/* 1-9 arası her rakam için pozisyon */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <Text
            key={num}
            style={[
              styles.noteText,
              { 
                // Not varsa görünür, yoksa şeffaf
                color: notes.includes(num) ? colors.textNotes : 'transparent',
                opacity: notes.includes(num) ? 1 : 0,
              },
            ]}
          >
            {num}
          </Text>
        ))}
      </View>
    );
  };

  // ----- RENDER -----
  return (
    <TouchableOpacity
      style={[
        styles.cell,
        { backgroundColor },
        // Kutu kenar çizgileri
        isBoxBorderRight && styles.boxBorderRight,
        isBoxBorderBottom && styles.boxBorderBottom,
        // Seçili hücre vurgusu
        isSelected && styles.selectedCell,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Değer varsa göster */}
      {cell.value !== 0 ? (
        <Text
          style={[
            styles.valueText,
            { color: textColor },
            cell.isOriginal && styles.originalText,
            isSelected && styles.selectedText,
          ]}
        >
          {cell.value}
        </Text>
      ) : cell.notes.size > 0 ? (
        // Değer yoksa ve not varsa notları göster
        renderNotes()
      ) : null}
    </TouchableOpacity>
  );
};

// -----------------------------------------------------------------------------
// STİL OLUŞTURUCU
// -----------------------------------------------------------------------------

/**
 * Tema renklerine göre stil objesi oluşturur
 * @param colors - Aktif tema renkleri
 */
const createStyles = (colors: ColorTheme) =>
  StyleSheet.create({
    // Ana hücre container'ı
    cell: {
      flex: 1,
      aspectRatio: 1,           // Kare şekil
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 0.5,
      borderColor: colors.cellBorder,
    },
    // Sağ kutu kenarı (kalın çizgi)
    boxBorderRight: {
      borderRightWidth: 2,
      borderRightColor: colors.gridBorder,
    },
    // Alt kutu kenarı (kalın çizgi)
    boxBorderBottom: {
      borderBottomWidth: 2,
      borderBottomColor: colors.gridBorder,
    },
    // Seçili hücre vurgusu
    selectedCell: {
      borderColor: colors.primary,
      borderWidth: 2,
    },
    // Değer metni
    valueText: {
      fontSize: 22,
      fontWeight: '500',
    },
    // Orijinal (başlangıç) değer metni
    originalText: {
      fontWeight: '700',  // Daha kalın
    },
    // Seçili hücre metni
    selectedText: {
      fontWeight: '700',
    },
    // Not container'ı (3x3 grid)
    notesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      width: '100%',
      height: '100%',
      padding: 2,
    },
    // Tek not metni
    noteText: {
      width: '33.33%',    // 3 sütun
      height: '33.33%',   // 3 satır
      fontSize: 9,
      fontWeight: '500',
      textAlign: 'center',
      lineHeight: 12,
    },
  });

// -----------------------------------------------------------------------------
// EXPORT
// -----------------------------------------------------------------------------

// React.memo ile sarılmış - props değişmezse yeniden render olmaz
export const Cell = memo(CellComponent);
