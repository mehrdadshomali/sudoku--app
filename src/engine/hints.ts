/**
 * =============================================================================
 * AKILLI İPUCU SİSTEMİ
 * =============================================================================
 * Bu dosya, Sudoku çözüm tekniklerini kullanarak oyuncuya ipucu veren
 * algoritmaları içerir. Teknikler zorluk sırasına göre denenir.
 */

import { SudokuGrid, HintResult, Position } from '../types';
import { getCandidates, isValidPlacement } from './generator';

// -----------------------------------------------------------------------------
// SABİTLER
// -----------------------------------------------------------------------------

const GRID_SIZE = 9;   // Sudoku grid boyutu
const BOX_SIZE = 3;    // 3x3 kutu boyutu

// -----------------------------------------------------------------------------
// YARDIMCI FONKSİYONLAR
// -----------------------------------------------------------------------------

/**
 * Tüm boş hücreleri ve adaylarını listeler
 * İpucu algoritmalarının temel veri kaynağı
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @returns Boş hücreler ve aday rakamları
 */
const getEmptyCellsWithCandidates = (
  grid: SudokuGrid
): { pos: Position; candidates: number[] }[] => {
  const cells: { pos: Position; candidates: number[] }[] = [];
  
  // Tüm grid'i tara
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      // Sadece boş hücreleri değerlendir
      if (grid[row][col] === 0) {
        const candidates = getCandidates(grid, row, col);
        cells.push({ pos: { row, col }, candidates });
      }
    }
  }
  
  return cells;
};

// -----------------------------------------------------------------------------
// TEKNİK 1: NAKED SINGLE (TEK ADAY)
// -----------------------------------------------------------------------------

/**
 * Naked Single Tekniği
 * Bir hücrede sadece tek bir olası rakam kaldığında bu teknik uygulanır.
 * En basit ve en sık kullanılan Sudoku tekniğidir.
 * 
 * Örnek: Bir hücrede 1-8 rakamları satır/sütun/kutu tarafından engellenmiş,
 * sadece 9 yerleştirilebilir durumda.
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @returns İpucu sonucu veya null
 */
const findNakedSingle = (grid: SudokuGrid): HintResult | null => {
  const cells = getEmptyCellsWithCandidates(grid);
  
  // Tek adaya sahip hücre ara
  for (const { pos, candidates } of cells) {
    if (candidates.length === 1) {
      return {
        position: pos,
        value: candidates[0],
        technique: 'Naked Single',
        explanation: `Bu hücrede sadece ${candidates[0]} rakamı olabilir. Diğer tüm rakamlar satır, sütun veya kutu tarafından engellenmiş.`,
      };
    }
  }
  
  return null;
};

// -----------------------------------------------------------------------------
// TEKNİK 2: HIDDEN SINGLE (GİZLİ TEK)
// -----------------------------------------------------------------------------

/**
 * Hidden Single Tekniği
 * Bir rakam, bir satır/sütun/kutuda sadece tek bir hücreye yerleştirilebiliyorsa
 * bu teknik uygulanır. Hücrede başka adaylar olsa bile bu rakam kesindir.
 * 
 * Örnek: 5 rakamı 3. satırda sadece 7. sütuna yerleştirilebilir,
 * çünkü diğer boş hücreler 5'i kabul etmiyor.
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @returns İpucu sonucu veya null
 */
const findHiddenSingle = (grid: SudokuGrid): HintResult | null => {
  // ----- SATIR KONTROLÜ -----
  for (let row = 0; row < GRID_SIZE; row++) {
    // Her rakam için kontrol
    for (let num = 1; num <= 9; num++) {
      const possibleCols: number[] = [];
      
      // Bu rakam hangi sütunlara yerleştirilebilir?
      for (let col = 0; col < GRID_SIZE; col++) {
        if (grid[row][col] === 0 && isValidPlacement(grid, row, col, num)) {
          possibleCols.push(col);
        }
      }
      
      // Sadece tek bir yer varsa - Hidden Single bulundu!
      if (possibleCols.length === 1) {
        return {
          position: { row, col: possibleCols[0] },
          value: num,
          technique: 'Hidden Single (Satır)',
          explanation: `${row + 1}. satırda ${num} rakamı sadece bu hücreye yerleştirilebilir.`,
        };
      }
    }
  }
  
  // ----- SÜTUN KONTROLÜ -----
  for (let col = 0; col < GRID_SIZE; col++) {
    for (let num = 1; num <= 9; num++) {
      const possibleRows: number[] = [];
      
      // Bu rakam hangi satırlara yerleştirilebilir?
      for (let row = 0; row < GRID_SIZE; row++) {
        if (grid[row][col] === 0 && isValidPlacement(grid, row, col, num)) {
          possibleRows.push(row);
        }
      }
      
      // Sadece tek bir yer varsa
      if (possibleRows.length === 1) {
        return {
          position: { row: possibleRows[0], col },
          value: num,
          technique: 'Hidden Single (Sütun)',
          explanation: `${col + 1}. sütunda ${num} rakamı sadece bu hücreye yerleştirilebilir.`,
        };
      }
    }
  }
  
  // ----- 3x3 KUTU KONTROLÜ -----
  // Her kutuyu tara (sol üst köşe koordinatları: 0,0 / 0,3 / 0,6 / 3,0 / ...)
  for (let boxRow = 0; boxRow < GRID_SIZE; boxRow += BOX_SIZE) {
    for (let boxCol = 0; boxCol < GRID_SIZE; boxCol += BOX_SIZE) {
      for (let num = 1; num <= 9; num++) {
        const possibleCells: Position[] = [];
        
        // Kutu içindeki tüm hücreleri kontrol et
        for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
          for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
            if (grid[r][c] === 0 && isValidPlacement(grid, r, c, num)) {
              possibleCells.push({ row: r, col: c });
            }
          }
        }
        
        // Sadece tek bir yer varsa
        if (possibleCells.length === 1) {
          return {
            position: possibleCells[0],
            value: num,
            technique: 'Hidden Single (Kutu)',
            explanation: `Bu 3x3 kutuda ${num} rakamı sadece bu hücreye yerleştirilebilir.`,
          };
        }
      }
    }
  }
  
  return null;
};

// -----------------------------------------------------------------------------
// TEKNİK 3: POINTING PAIR (İŞARET EDEN ÇİFT)
// -----------------------------------------------------------------------------

/**
 * Pointing Pair/Triple Tekniği
 * Bir kutuda bir rakam sadece tek bir satır veya sütunda bulunabiliyorsa,
 * o satır/sütundaki diğer kutulardaki aynı rakam adayları elenebilir.
 * 
 * Bu teknik doğrudan değer vermez ama aday eleme için kullanılır.
 * Burada sadece bilgi amaçlı ipucu olarak sunuyoruz.
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @returns İpucu sonucu veya null
 */
const findPointingPair = (grid: SudokuGrid): HintResult | null => {
  // Her 3x3 kutuyu tara
  for (let boxRow = 0; boxRow < GRID_SIZE; boxRow += BOX_SIZE) {
    for (let boxCol = 0; boxCol < GRID_SIZE; boxCol += BOX_SIZE) {
      // Her rakam için kontrol
      for (let num = 1; num <= 9; num++) {
        const positions: Position[] = [];
        
        // Bu rakam kutuda nerelere yerleştirilebilir?
        for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
          for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
            if (grid[r][c] === 0 && isValidPlacement(grid, r, c, num)) {
              positions.push({ row: r, col: c });
            }
          }
        }
        
        // 2 veya 3 pozisyon varsa pointing pair/triple olabilir
        if (positions.length >= 2 && positions.length <= 3) {
          // Tüm pozisyonlar aynı satırda mı?
          const allSameRow = positions.every(p => p.row === positions[0].row);
          if (allSameRow) {
            return {
              position: positions[0],
              value: num,
              technique: 'Pointing Pair',
              explanation: `${num} rakamı bu kutuda sadece ${positions[0].row + 1}. satırda olabilir. Bu satırdaki diğer kutulardaki ${num} adayları elenebilir.`,
            };
          }
          
          // Tüm pozisyonlar aynı sütunda mı?
          const allSameCol = positions.every(p => p.col === positions[0].col);
          if (allSameCol) {
            return {
              position: positions[0],
              value: num,
              technique: 'Pointing Pair',
              explanation: `${num} rakamı bu kutuda sadece ${positions[0].col + 1}. sütunda olabilir. Bu sütundaki diğer kutulardaki ${num} adayları elenebilir.`,
            };
          }
        }
      }
    }
  }
  
  return null;
};

// -----------------------------------------------------------------------------
// ANA İPUCU FONKSİYONU
// -----------------------------------------------------------------------------

/**
 * Ana ipucu fonksiyonu
 * Teknikleri zorluk sırasına göre dener ve ilk bulunan ipucunu döndürür.
 * Hiçbir teknik çalışmazsa çözümden direkt değer verir.
 * 
 * @param grid - Mevcut oyun tahtası
 * @param solution - Bulmacının çözümü
 * @returns İpucu sonucu veya null (tahta doluysa)
 */
export const getHint = (
  grid: SudokuGrid,
  solution: SudokuGrid
): HintResult | null => {
  // TEKNİK 1: Naked Single (en kolay)
  let hint = findNakedSingle(grid);
  if (hint) return hint;
  
  // TEKNİK 2: Hidden Single
  hint = findHiddenSingle(grid);
  if (hint) return hint;
  
  // TEKNİK 3: Pointing Pair
  hint = findPointingPair(grid);
  if (hint) return hint;
  
  // FALLBACK: Hiçbir teknik çalışmadı, çözümden direkt değer ver
  // İlk boş hücreyi bul ve çözümü göster
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (grid[row][col] === 0) {
        return {
          position: { row, col },
          value: solution[row][col],
          technique: 'Çözüm İpucu',
          explanation: 'Bu hücrenin doğru değeri gösteriliyor.',
        };
      }
    }
  }
  
  // Tahta tamamen dolu
  return null;
};

// -----------------------------------------------------------------------------
// NOT YÖNETİM FONKSİYONLARI
// -----------------------------------------------------------------------------

/**
 * Tüm boş hücreler için otomatik not hesaplar
 * Her hücre için geçerli tüm adayları Set olarak döndürür
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @returns 9x9 not matrisi
 */
export const calculateAllNotes = (grid: SudokuGrid): Set<number>[][] => {
  // Boş Set'lerden oluşan 9x9 matris oluştur
  const notes: Set<number>[][] = Array(GRID_SIZE)
    .fill(null)
    .map(() =>
      Array(GRID_SIZE)
        .fill(null)
        .map(() => new Set<number>())
    );
  
  // Her hücre için adayları hesapla
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      // Sadece boş hücreler için not hesapla
      if (grid[row][col] === 0) {
        const candidates = getCandidates(grid, row, col);
        notes[row][col] = new Set(candidates);
      }
    }
  }
  
  return notes;
};

/**
 * Bir rakam yerleştirildiğinde ilgili notları günceller
 * Aynı satır, sütun ve kutudaki hücrelerden bu rakamı siler
 * 
 * @param notes - Mevcut not matrisi
 * @param row - Yerleştirilen hücrenin satırı
 * @param col - Yerleştirilen hücrenin sütunu
 * @param num - Yerleştirilen rakam
 * @returns Güncellenmiş not matrisi (yeni referans)
 */
export const updateNotesAfterPlacement = (
  notes: Set<number>[][],
  row: number,
  col: number,
  num: number
): Set<number>[][] => {
  // Derin kopya oluştur (immutability için)
  const newNotes = notes.map(r => r.map(c => new Set(c)));
  
  // Yerleştirilen hücrenin notlarını temizle
  newNotes[row][col].clear();
  
  // SATIR: Bu satırdaki tüm hücrelerden rakamı sil
  for (let c = 0; c < GRID_SIZE; c++) {
    newNotes[row][c].delete(num);
  }
  
  // SÜTUN: Bu sütundaki tüm hücrelerden rakamı sil
  for (let r = 0; r < GRID_SIZE; r++) {
    newNotes[r][col].delete(num);
  }
  
  // KUTU: Aynı 3x3 kutudaki tüm hücrelerden rakamı sil
  const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
  
  for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
    for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
      newNotes[r][c].delete(num);
    }
  }
  
  return newNotes;
};
