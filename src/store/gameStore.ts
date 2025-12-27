/**
 * =============================================================================
 * OYUN STATE YÖNETİMİ (ZUSTAND)
 * =============================================================================
 * Bu dosya, uygulamanın ana state'ini yönetir. Zustand kullanılarak
 * hafif ve performanslı bir state management sağlanır.
 * 
 * Özellikler:
 * - Oyun durumu (tahta, seçili hücre, mod, vb.)
 * - Undo/Redo geçmişi
 * - İstatistikler
 * - Ayarlar
 * - AsyncStorage ile kalıcılık
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Board,
  Cell,
  CellValue,
  Difficulty,
  GameState,
  GameStats,
  HistoryEntry,
  HintResult,
  InputMode,
  Position,
  SudokuGrid,
} from '../types';
import {
  generatePuzzle,
  isPuzzleComplete,
  getHint,
  updateNotesAfterPlacement,
  calculateAllNotes,
} from '../engine';

// -----------------------------------------------------------------------------
// YARDIMCI FONKSİYONLAR
// -----------------------------------------------------------------------------

/**
 * SudokuGrid'den Board oluşturur
 * Her hücreyi Cell objesine dönüştürür
 * 
 * @param puzzle - Sudoku grid'i
 * @returns Board (Cell matrisi)
 */
const createBoard = (puzzle: SudokuGrid): Board => {
  return puzzle.map(row =>
    row.map(value => ({
      value,                      // Hücre değeri
      isOriginal: value !== 0,    // Başlangıç hücresi mi?
      isError: false,             // Hata yok
      notes: new Set<number>(),   // Boş not seti
    }))
  );
};

/**
 * Board'dan SudokuGrid çıkarır
 * Sadece değerleri alır, diğer bilgileri atar
 * 
 * @param board - Oyun tahtası
 * @returns Sadece değerlerden oluşan grid
 */
const extractGrid = (board: Board): SudokuGrid => {
  return board.map(row => row.map(cell => cell.value)) as SudokuGrid;
};

/**
 * Board'un derin kopyasını oluşturur
 * Undo/Redo için gerekli (immutability)
 * 
 * @param board - Kopyalanacak tahta
 * @returns Yeni Board referansı
 */
const cloneBoard = (board: Board): Board => {
  return board.map(row =>
    row.map(cell => ({
      ...cell,                    // Tüm özellikleri kopyala
      notes: new Set(cell.notes), // Set'i de kopyala (referans değil)
    }))
  );
};

// -----------------------------------------------------------------------------
// STORE TİP TANIMI
// -----------------------------------------------------------------------------

/**
 * Tüm store state ve action'larının tip tanımı
 */
interface GameStore extends GameState {
  // Geçmiş yönetimi
  undoStack: HistoryEntry[];  // Geri alma yığını
  redoStack: HistoryEntry[];  // İleri alma yığını
  
  // İstatistikler
  stats: GameStats;
  
  // Ayarlar
  showErrors: boolean;           // Hataları göster
  autoRemoveNotes: boolean;      // Notları otomatik güncelle
  highlightSameNumbers: boolean; // Aynı rakamları vurgula
  highlightRowCol: boolean;      // Satır/sütun vurgulama
  
  // İpucu
  currentHint: HintResult | null;
  
  // ===== ACTIONS =====
  
  // Oyun kontrolleri
  newGame: (difficulty: Difficulty) => void;
  selectCell: (position: Position | null) => void;
  selectDigit: (digit: number | null) => void;
  placeNumber: (num: number) => void;
  clearCell: () => void;
  
  // Not işlemleri
  toggleNote: (num: number) => void;
  toggleNotesMode: () => void;
  autoFillNotes: () => void;
  
  // Giriş modu
  setInputMode: (mode: InputMode) => void;
  
  // Geçmiş
  undo: () => void;
  redo: () => void;
  
  // İpucu
  getHintAction: () => void;
  applyHint: () => void;
  clearHint: () => void;
  
  // Zamanlayıcı
  togglePause: () => void;
  updateTimer: () => void;
  
  // Ayar toggle'ları
  toggleShowErrors: () => void;
  toggleAutoRemoveNotes: () => void;
  toggleHighlightSameNumbers: () => void;
  toggleHighlightRowCol: () => void;
  
  // İstatistik
  resetStats: () => void;
}

// -----------------------------------------------------------------------------
// BAŞLANGIÇ DEĞERLERİ
// -----------------------------------------------------------------------------

/**
 * Başlangıç istatistikleri
 */
const initialStats: GameStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  bestTimes: { easy: null, medium: null, hard: null, expert: null },
  currentStreak: 0,
  bestStreak: 0,
  totalPlayTime: 0,
};

/**
 * Boş oyun tahtası oluşturur
 */
const createInitialBoard = (): Board => {
  return Array(9)
    .fill(null)
    .map(() =>
      Array(9)
        .fill(null)
        .map(() => ({
          value: 0 as CellValue,
          isOriginal: false,
          isError: false,
          notes: new Set<number>(),
        }))
    );
};

/**
 * Boş çözüm grid'i oluşturur
 */
const createInitialSolution = (): SudokuGrid => {
  return Array(9)
    .fill(null)
    .map(() => Array(9).fill(0)) as SudokuGrid;
};

// -----------------------------------------------------------------------------
// ZUSTAND STORE
// -----------------------------------------------------------------------------

export const useGameStore = create<GameStore>()(
  // persist middleware: Belirli state'leri AsyncStorage'a kaydeder
  persist(
    (set, get) => ({
      // ===== BAŞLANGIÇ STATE =====
      board: createInitialBoard(),
      solution: createInitialSolution(),
      selectedCell: null,
      selectedDigit: null,
      inputMode: 'cell-first',
      isNotesMode: false,
      difficulty: 'medium',
      isComplete: false,
      isPaused: false,
      elapsedTime: 0,
      hintsUsed: 0,
      errorsCount: 0,
      undoStack: [],
      redoStack: [],
      stats: initialStats,
      showErrors: true,
      autoRemoveNotes: true,
      highlightSameNumbers: true,
      highlightRowCol: true,
      currentHint: null,

      // ===== OYUN KONTROL ACTIONS =====

      /**
       * Yeni oyun başlatır
       * Belirtilen zorlukta yeni bulmaca üretir ve state'i sıfırlar
       */
      newGame: (difficulty) => {
        // Yeni bulmaca üret
        const { puzzle, solution } = generatePuzzle(difficulty);
        // Bulmacadan Board oluştur
        const board = createBoard(puzzle);
        
        // Tüm oyun state'ini sıfırla
        set({
          board,
          solution,
          difficulty,
          selectedCell: null,
          selectedDigit: null,
          isNotesMode: false,
          isComplete: false,
          isPaused: false,
          elapsedTime: 0,
          hintsUsed: 0,
          errorsCount: 0,
          undoStack: [],
          redoStack: [],
          currentHint: null,
          // İstatistik: Oynanan oyun sayısını artır
          stats: {
            ...get().stats,
            gamesPlayed: get().stats.gamesPlayed + 1,
          },
        });
      },

      /**
       * Hücre seçimi
       * digit-first modda seçili rakamı otomatik yerleştirir
       */
      selectCell: (position) => {
        const { inputMode, selectedDigit, board } = get();
        
        // Digit-first modda: Seçili rakam varsa ve hücre seçildiyse yerleştir
        if (inputMode === 'digit-first' && selectedDigit && position) {
          const cell = board[position.row][position.col];
          // Orijinal hücrelere yazılamaz
          if (!cell.isOriginal) {
            get().placeNumber(selectedDigit);
          }
        }
        
        // Seçili hücreyi güncelle
        set({ selectedCell: position });
      },

      /**
       * Rakam seçimi
       * cell-first modda seçili hücreye yerleştirir
       */
      selectDigit: (digit) => {
        const { inputMode, selectedCell, board } = get();
        
        if (inputMode === 'digit-first') {
          // Digit-first: Sadece rakamı seç
          set({ selectedDigit: digit });
        } else if (selectedCell && digit) {
          // Cell-first: Seçili hücreye yerleştir
          const cell = board[selectedCell.row][selectedCell.col];
          if (!cell.isOriginal) {
            get().placeNumber(digit);
          }
        }
      },

      /**
       * Rakam yerleştirme
       * Ana oyun mekaniği - hücreye değer yazar veya not ekler
       */
      placeNumber: (num) => {
        const { selectedCell, board, solution, isNotesMode, showErrors, autoRemoveNotes } = get();
        
        // Seçili hücre yoksa işlem yapma
        if (!selectedCell) return;
        
        const { row, col } = selectedCell;
        const cell = board[row][col];
        
        // Orijinal hücrelere yazılamaz
        if (cell.isOriginal) return;
        
        // Undo için mevcut durumu kaydet
        const undoStack = [...get().undoStack, { board: cloneBoard(board), action: 'place' }];
        
        // Tahtanın kopyasını al
        const newBoard = cloneBoard(board);
        
        if (isNotesMode) {
          // NOT MODU: Rakamı not olarak ekle/çıkar
          if (newBoard[row][col].notes.has(num)) {
            newBoard[row][col].notes.delete(num);  // Varsa sil
          } else {
            newBoard[row][col].notes.add(num);     // Yoksa ekle
          }
        } else {
          // NORMAL MOD: Rakamı yerleştir
          newBoard[row][col].value = num as CellValue;
          newBoard[row][col].notes.clear();  // Notları temizle
          
          // Hata kontrolü
          if (showErrors && num !== solution[row][col]) {
            newBoard[row][col].isError = true;
            set({ errorsCount: get().errorsCount + 1 });
          } else {
            newBoard[row][col].isError = false;
          }
          
          // Otomatik not güncelleme
          if (autoRemoveNotes) {
            const grid = extractGrid(newBoard);
            // İlgili satır/sütun/kutudaki notlardan bu rakamı sil
            const updatedNotes = updateNotesAfterPlacement(
              newBoard.map(r => r.map(c => c.notes)),
              row,
              col,
              num
            );
            // Güncellenmiş notları tahtaya uygula
            for (let r = 0; r < 9; r++) {
              for (let c = 0; c < 9; c++) {
                newBoard[r][c].notes = updatedNotes[r][c];
              }
            }
          }
        }
        
        // Tamamlanma kontrolü
        const grid = extractGrid(newBoard);
        const complete = isPuzzleComplete(grid);
        let isCorrect = true;
        
        if (complete) {
          // Tüm hücreler çözümle eşleşiyor mu?
          for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
              if (grid[r][c] !== solution[r][c]) {
                isCorrect = false;
                break;
              }
            }
            if (!isCorrect) break;
          }
          
          // Doğru tamamlandıysa istatistikleri güncelle
          if (isCorrect) {
            const { stats, difficulty, elapsedTime } = get();
            const bestTime = stats.bestTimes[difficulty];
            const newBestTimes = { ...stats.bestTimes };
            
            // Yeni rekor mu?
            if (!bestTime || elapsedTime < bestTime) {
              newBestTimes[difficulty] = elapsedTime;
            }
            
            set({
              stats: {
                ...stats,
                gamesWon: stats.gamesWon + 1,
                bestTimes: newBestTimes,
                currentStreak: stats.currentStreak + 1,
                bestStreak: Math.max(stats.bestStreak, stats.currentStreak + 1),
                totalPlayTime: stats.totalPlayTime + elapsedTime,
              },
            });
          }
        }
        
        // State'i güncelle
        set({
          board: newBoard,
          undoStack,
          redoStack: [],  // Yeni hamle yapıldığında redo geçmişi temizlenir
          isComplete: complete && isCorrect,
        });
      },

      /**
       * Hücreyi temizler
       * Değeri ve notları sıfırlar
       */
      clearCell: () => {
        const { selectedCell, board } = get();
        if (!selectedCell) return;
        
        const { row, col } = selectedCell;
        const cell = board[row][col];
        
        // Orijinal hücreler temizlenemez
        if (cell.isOriginal) return;
        
        // Undo için kaydet
        const undoStack = [...get().undoStack, { board: cloneBoard(board), action: 'clear' }];
        const newBoard = cloneBoard(board);
        
        // Hücreyi sıfırla
        newBoard[row][col].value = 0;
        newBoard[row][col].isError = false;
        newBoard[row][col].notes.clear();
        
        set({ board: newBoard, undoStack, redoStack: [] });
      },

      // ===== NOT İŞLEMLERİ =====

      /**
       * Tek bir notu toggle eder
       */
      toggleNote: (num) => {
        const { selectedCell, board } = get();
        if (!selectedCell) return;
        
        const { row, col } = selectedCell;
        const cell = board[row][col];
        
        // Orijinal veya dolu hücrelere not eklenemez
        if (cell.isOriginal || cell.value !== 0) return;
        
        const undoStack = [...get().undoStack, { board: cloneBoard(board), action: 'note' }];
        const newBoard = cloneBoard(board);
        
        // Not toggle
        if (newBoard[row][col].notes.has(num)) {
          newBoard[row][col].notes.delete(num);
        } else {
          newBoard[row][col].notes.add(num);
        }
        
        set({ board: newBoard, undoStack, redoStack: [] });
      },

      /**
       * Not modunu açar/kapar
       */
      toggleNotesMode: () => set({ isNotesMode: !get().isNotesMode }),

      /**
       * Giriş modunu değiştirir
       */
      setInputMode: (mode) => set({ inputMode: mode }),

      // ===== GEÇMİŞ YÖNETİMİ =====

      /**
       * Son hamleyi geri alır
       */
      undo: () => {
        const { undoStack, board } = get();
        if (undoStack.length === 0) return;
        
        // Undo stack'ten son durumu al
        const newUndoStack = [...undoStack];
        const lastState = newUndoStack.pop()!;
        
        // Mevcut durumu redo stack'e ekle
        const redoStack = [...get().redoStack, { board: cloneBoard(board), action: 'undo' }];
        
        set({ board: lastState.board, undoStack: newUndoStack, redoStack });
      },

      /**
       * Geri alınan hamleyi yeniden uygular
       */
      redo: () => {
        const { redoStack, board } = get();
        if (redoStack.length === 0) return;
        
        // Redo stack'ten son durumu al
        const newRedoStack = [...redoStack];
        const nextState = newRedoStack.pop()!;
        
        // Mevcut durumu undo stack'e ekle
        const undoStack = [...get().undoStack, { board: cloneBoard(board), action: 'redo' }];
        
        set({ board: nextState.board, undoStack, redoStack: newRedoStack });
      },

      // ===== İPUCU SİSTEMİ =====

      /**
       * İpucu ister
       */
      getHintAction: () => {
        const { board, solution } = get();
        const grid = extractGrid(board);
        const hint = getHint(grid, solution);
        set({ currentHint: hint, hintsUsed: get().hintsUsed + 1 });
      },

      /**
       * İpucunu uygular (değeri yerleştirir)
       */
      applyHint: () => {
        const { currentHint, board } = get();
        if (!currentHint) return;
        
        const { position, value } = currentHint;
        set({ selectedCell: position });
        
        const undoStack = [...get().undoStack, { board: cloneBoard(board), action: 'hint' }];
        const newBoard = cloneBoard(board);
        
        newBoard[position.row][position.col].value = value as CellValue;
        newBoard[position.row][position.col].notes.clear();
        
        set({ board: newBoard, undoStack, redoStack: [], currentHint: null });
      },

      /**
       * İpucu modalını kapatır
       */
      clearHint: () => set({ currentHint: null }),

      /**
       * Tüm boş hücrelere otomatik not doldurur
       */
      autoFillNotes: () => {
        const { board } = get();
        const grid = extractGrid(board);
        const notes = calculateAllNotes(grid);
        
        const undoStack = [...get().undoStack, { board: cloneBoard(board), action: 'autoNotes' }];
        const newBoard = cloneBoard(board);
        
        // Hesaplanan notları tahtaya uygula
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (newBoard[r][c].value === 0) {
              newBoard[r][c].notes = notes[r][c];
            }
          }
        }
        
        set({ board: newBoard, undoStack, redoStack: [] });
      },

      // ===== ZAMANLAYICI =====

      /**
       * Oyunu duraklatır/devam ettirir
       */
      togglePause: () => set({ isPaused: !get().isPaused }),

      /**
       * Zamanlayıcıyı günceller (her saniye çağrılır)
       */
      updateTimer: () => {
        if (!get().isPaused && !get().isComplete) {
          set({ elapsedTime: get().elapsedTime + 1 });
        }
      },

      // ===== AYAR TOGGLE'LARI =====

      toggleShowErrors: () => set({ showErrors: !get().showErrors }),
      toggleAutoRemoveNotes: () => set({ autoRemoveNotes: !get().autoRemoveNotes }),
      toggleHighlightSameNumbers: () => set({ highlightSameNumbers: !get().highlightSameNumbers }),
      toggleHighlightRowCol: () => set({ highlightRowCol: !get().highlightRowCol }),
      
      /**
       * İstatistikleri sıfırlar
       */
      resetStats: () => set({ stats: initialStats }),
    }),
    {
      // Persist konfigürasyonu
      name: 'sudoku-storage',  // AsyncStorage key'i
      storage: createJSONStorage(() => AsyncStorage),
      
      // Sadece belirli state'leri kaydet (tahta durumu kaydedilmez)
      partialize: (state) => ({
        stats: state.stats,
        showErrors: state.showErrors,
        autoRemoveNotes: state.autoRemoveNotes,
        highlightSameNumbers: state.highlightSameNumbers,
        highlightRowCol: state.highlightRowCol,
        inputMode: state.inputMode,
      }),
    }
  )
);
