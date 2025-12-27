/**
 * =============================================================================
 * SUDOKU TİP TANIMLARI
 * =============================================================================
 * Bu dosya, uygulamada kullanılan tüm TypeScript tip tanımlarını içerir.
 * Tip güvenliği sağlayarak hataları derleme zamanında yakalar.
 */

// -----------------------------------------------------------------------------
// TEMEL TİPLER
// -----------------------------------------------------------------------------

/**
 * Hücre değeri tipi
 * 0: Boş hücre
 * 1-9: Geçerli Sudoku rakamları
 */
export type CellValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/**
 * 9x9 Sudoku grid'i
 * İki boyutlu dizi olarak temsil edilir
 */
export type SudokuGrid = CellValue[][];

/**
 * Not grid'i - Her hücre için aday rakamları tutar
 * Set kullanarak hızlı ekleme/silme/kontrol sağlar
 */
export type NotesGrid = Set<number>[][];

// -----------------------------------------------------------------------------
// HÜCRE YAPISI
// -----------------------------------------------------------------------------

/**
 * Tek bir Sudoku hücresinin yapısı
 */
export interface Cell {
  value: CellValue;        // Hücredeki mevcut değer (0 = boş)
  isOriginal: boolean;     // Başlangıçta verilen hücre mi? (değiştirilemez)
  isError: boolean;        // Hatalı giriş yapıldı mı?
  notes: Set<number>;      // Kullanıcının not aldığı aday rakamlar
}

/**
 * Oyun tahtası - 9x9 Cell dizisi
 */
export type Board = Cell[][];

// -----------------------------------------------------------------------------
// POZİSYON VE AYARLAR
// -----------------------------------------------------------------------------

/**
 * Grid üzerinde bir konum
 */
export interface Position {
  row: number;  // Satır indeksi (0-8)
  col: number;  // Sütun indeksi (0-8)
}

/**
 * Zorluk seviyeleri
 * easy: 36-42 boş hücre
 * medium: 46-52 boş hücre
 * hard: 53-58 boş hücre
 * expert: 59-64 boş hücre
 */
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

/**
 * Giriş modları
 * digit-first: Önce rakam seç, sonra hücreye tıkla
 * cell-first: Önce hücre seç, sonra rakama tıkla
 */
export type InputMode = 'digit-first' | 'cell-first';

/**
 * Tema modu
 */
export type ThemeMode = 'light' | 'dark';

// -----------------------------------------------------------------------------
// OYUN DURUMU
// -----------------------------------------------------------------------------

/**
 * Oyunun anlık durumunu tutan ana state yapısı
 */
export interface GameState {
  board: Board;                    // Mevcut oyun tahtası
  solution: SudokuGrid;            // Bulmacının çözümü (ipucu ve doğrulama için)
  selectedCell: Position | null;   // Seçili hücre konumu
  selectedDigit: number | null;    // Seçili rakam (digit-first modda)
  inputMode: InputMode;            // Aktif giriş modu
  isNotesMode: boolean;            // Not alma modu aktif mi?
  difficulty: Difficulty;          // Mevcut zorluk seviyesi
  isComplete: boolean;             // Bulmaca tamamlandı mı?
  isPaused: boolean;               // Oyun duraklatıldı mı?
  elapsedTime: number;             // Geçen süre (saniye)
  hintsUsed: number;               // Kullanılan ipucu sayısı
  errorsCount: number;             // Yapılan hata sayısı
}

// -----------------------------------------------------------------------------
// GEÇMİŞ VE İSTATİSTİKLER
// -----------------------------------------------------------------------------

/**
 * Undo/Redo için geçmiş kaydı
 */
export interface HistoryEntry {
  board: Board;    // O anki tahta durumu
  action: string;  // Yapılan işlem açıklaması
}

/**
 * Oyuncu istatistikleri (kalıcı olarak saklanır)
 */
export interface GameStats {
  gamesPlayed: number;                           // Toplam oynanan oyun
  gamesWon: number;                              // Kazanılan oyun sayısı
  bestTimes: Record<Difficulty, number | null>;  // Her zorluk için en iyi süre
  currentStreak: number;                         // Mevcut galibiyet serisi
  bestStreak: number;                            // En uzun galibiyet serisi
  totalPlayTime: number;                         // Toplam oynama süresi (saniye)
}

// -----------------------------------------------------------------------------
// İPUCU SİSTEMİ
// -----------------------------------------------------------------------------

/**
 * İpucu sonucu yapısı
 */
export interface HintResult {
  position: Position;   // İpucunun gösterdiği hücre konumu
  value: number;        // Hücreye yerleştirilecek değer
  technique: string;    // Kullanılan çözüm tekniği adı
  explanation: string;  // Kullanıcıya gösterilecek açıklama
}
