/**
 * =============================================================================
 * SUDOKU GRID BİLEŞENİ
 * =============================================================================
 * 9x9 Sudoku tahtasını render eder.
 * Her hücre için seçim, vurgulama ve ipucu durumlarını hesaplar.
 * 
 * Performans Optimizasyonları:
 * - React.memo ile sarılmış
 * - useMemo ile hesaplamalar cache'lenmiş
 * - useCallback ile handler'lar memoize edilmiş
 */

import React, { memo, useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Cell } from './Cell';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';
import { Position } from '../types';

// -----------------------------------------------------------------------------
// GRID BİLEŞENİ
// -----------------------------------------------------------------------------

const GridComponent: React.FC = () => {
  // ----- STORE HOOK'LARI -----
  const {
    board,                    // Oyun tahtası (9x9 Cell dizisi)
    selectedCell,             // Seçili hücre konumu
    highlightSameNumbers,     // Aynı rakam vurgulama ayarı
    highlightRowCol,          // Satır/sütun vurgulama ayarı
    currentHint,              // Aktif ipucu
    selectCell,               // Hücre seçim fonksiyonu
  } = useGameStore();
  
  const { theme } = useThemeStore();

  // ----- HÜCRE TIKLAMA HANDLER'I -----
  // useCallback ile memoize - selectCell değişmezse yeniden oluşturulmaz
  const handleCellPress = useCallback(
    (position: Position) => {
      selectCell(position);
    },
    [selectCell]
  );

  // ----- SEÇİLİ HÜCRE DEĞERİ -----
  // Aynı rakam vurgulaması için kullanılır
  const selectedValue = useMemo(() => {
    if (!selectedCell) return null;
    return board[selectedCell.row][selectedCell.col].value;
  }, [selectedCell, board]);

  // ----- STİLLER -----
  const styles = useMemo(
    () =>
      StyleSheet.create({
        // Dış wrapper - gölge efekti için
        wrapper: {
          borderRadius: 12,
          overflow: 'hidden',
          // iOS gölge
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 1,
          shadowRadius: 12,
          // Android gölge
          elevation: 8,
        },
        // Ana grid container
        container: {
          width: '100%',
          aspectRatio: 1,  // Kare şekil
          backgroundColor: theme.colors.surface,
          borderWidth: 2,
          borderColor: theme.colors.gridBorder,
          borderRadius: 12,
          overflow: 'hidden',
        },
        // Satır container'ı
        row: {
          flex: 1,
          flexDirection: 'row',
        },
      }),
    [theme.colors]
  );

  // ----- RENDER -----
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* Her satır için */}
        {board.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {/* Her hücre için */}
            {row.map((cell, colIndex) => {
              const position = { row: rowIndex, col: colIndex };
              
              // ----- HÜCRE DURUM HESAPLAMALARI -----
              
              // Bu hücre seçili mi?
              const isSelected =
                selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
              
              // Satır/sütun/kutu vurgulaması
              // Seçili hücre ile aynı satır, sütun veya 3x3 kutuda mı?
              const isHighlighted =
                highlightRowCol &&
                selectedCell &&
                !isSelected &&  // Seçili hücreyi vurgulama
                (selectedCell.row === rowIndex ||  // Aynı satır
                  selectedCell.col === colIndex ||  // Aynı sütun
                  // Aynı 3x3 kutu
                  (Math.floor(selectedCell.row / 3) === Math.floor(rowIndex / 3) &&
                    Math.floor(selectedCell.col / 3) === Math.floor(colIndex / 3)));
              
              // Aynı rakam vurgulaması
              // Seçili hücre ile aynı değere sahip mi?
              const isSameNumber =
                highlightSameNumbers &&
                selectedValue !== null &&
                selectedValue !== 0 &&  // Boş hücre değilse
                cell.value === selectedValue &&
                !isSelected;  // Seçili hücreyi vurgulama
              
              // İpucu vurgulaması
              // Bu hücre ipucu gösterilen hücre mi?
              const isHinted =
                currentHint?.position.row === rowIndex &&
                currentHint?.position.col === colIndex;

              return (
                <Cell
                  key={`${rowIndex}-${colIndex}`}
                  cell={cell}
                  position={position}
                  isSelected={isSelected}
                  isHighlighted={!!isHighlighted}
                  isSameNumber={isSameNumber}
                  isHinted={isHinted}
                  onPress={handleCellPress}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

// -----------------------------------------------------------------------------
// EXPORT
// -----------------------------------------------------------------------------

// React.memo ile sarılmış - gereksiz re-render'ları önler
export const Grid = memo(GridComponent);
