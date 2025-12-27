/**
 * =============================================================================
 * SUDOKU ÜRETİM VE ÇÖZÜM MOTORU
 * =============================================================================
 * Bu dosya, Sudoku bulmacalarının üretilmesi ve çözülmesi için gerekli
 * algoritmaları içerir. Backtracking algoritması kullanılarak benzersiz
 * çözümlü bulmacalar üretilir.
 */

import { SudokuGrid, CellValue, Difficulty } from '../types';

// -----------------------------------------------------------------------------
// SABİTLER
// -----------------------------------------------------------------------------

const GRID_SIZE = 9;   // Sudoku grid boyutu (9x9)
const BOX_SIZE = 3;    // 3x3 kutu boyutu

// -----------------------------------------------------------------------------
// YARDIMCI FONKSİYONLAR
// -----------------------------------------------------------------------------

/**
 * Fisher-Yates Shuffle Algoritması
 * Bir diziyi rastgele karıştırır
 * @param array - Karıştırılacak dizi
 * @returns Karıştırılmış yeni dizi
 */
const shuffle = <T>(array: T[]): T[] => {
  // Orijinal diziyi bozmamak için kopya oluştur
  const result = [...array];
  
  // Sondan başa doğru her eleman için rastgele bir elemanla yer değiştir
  for (let i = result.length - 1; i > 0; i--) {
    // 0 ile i arasında rastgele bir indeks seç
    const j = Math.floor(Math.random() * (i + 1));
    // Elemanları yer değiştir (destructuring ile swap)
    [result[i], result[j]] = [result[j], result[i]];
  }
  
  return result;
};

// -----------------------------------------------------------------------------
// DOĞRULAMA FONKSİYONLARI
// -----------------------------------------------------------------------------

/**
 * Belirli bir hücreye rakam yerleştirmenin geçerli olup olmadığını kontrol eder
 * Sudoku kuralları: Aynı satır, sütun veya 3x3 kutuda aynı rakam olamaz
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @param row - Kontrol edilecek satır indeksi
 * @param col - Kontrol edilecek sütun indeksi
 * @param num - Yerleştirilmek istenen rakam
 * @returns Yerleştirme geçerli mi?
 */
export const isValidPlacement = (
  grid: SudokuGrid,
  row: number,
  col: number,
  num: number
): boolean => {
  // KURAL 1: Satır kontrolü
  // Aynı satırda bu rakam var mı?
  for (let c = 0; c < GRID_SIZE; c++) {
    if (grid[row][c] === num) return false;
  }

  // KURAL 2: Sütun kontrolü
  // Aynı sütunda bu rakam var mı?
  for (let r = 0; r < GRID_SIZE; r++) {
    if (grid[r][col] === num) return false;
  }

  // KURAL 3: 3x3 Kutu kontrolü
  // Hücrenin ait olduğu 3x3 kutunun başlangıç koordinatlarını hesapla
  const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;  // 0, 3 veya 6
  const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;  // 0, 3 veya 6
  
  // Kutu içindeki tüm hücreleri kontrol et
  for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
    for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
      if (grid[r][c] === num) return false;
    }
  }

  // Tüm kurallar geçildi, yerleştirme geçerli
  return true;
};

/**
 * Bir hücre için tüm geçerli aday rakamları bulur
 * 
 * @param grid - Mevcut Sudoku grid'i
 * @param row - Hücre satır indeksi
 * @param col - Hücre sütun indeksi
 * @returns Geçerli aday rakamların listesi
 */
export const getCandidates = (
  grid: SudokuGrid,
  row: number,
  col: number
): number[] => {
  // Hücre zaten doluysa aday yok
  if (grid[row][col] !== 0) return [];
  
  const candidates: number[] = [];
  
  // 1'den 9'a kadar her rakamı kontrol et
  for (let num = 1; num <= 9; num++) {
    // Eğer bu rakam yerleştirilebilirse adaylar listesine ekle
    if (isValidPlacement(grid, row, col, num)) {
      candidates.push(num);
    }
  }
  
  return candidates;
};

// -----------------------------------------------------------------------------
// ÇÖZÜM ALGORİTMASI
// -----------------------------------------------------------------------------

/**
 * Backtracking algoritması ile Sudoku çözer
 * MRV (Minimum Remaining Values) heuristic kullanarak optimize edilmiştir
 * 
 * @param grid - Çözülecek Sudoku grid'i
 * @returns Çözülmüş grid veya null (çözüm yoksa)
 */
export const solveSudoku = (grid: SudokuGrid): SudokuGrid | null => {
  // Orijinal grid'i bozmamak için derin kopya oluştur
  const solution = grid.map(row => [...row]) as SudokuGrid;
  
  /**
   * Recursive çözüm fonksiyonu
   * @returns Çözüm bulundu mu?
   */
  const solve = (): boolean => {
    // MRV Heuristic: En az adaya sahip boş hücreyi bul
    // Bu optimizasyon, backtracking sayısını önemli ölçüde azaltır
    let minCandidates = 10;  // Başlangıçta maksimum değer
    let bestCell: { row: number; col: number } | null = null;
    
    // Tüm hücreleri tara
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        // Sadece boş hücreleri değerlendir
        if (solution[row][col] === 0) {
          const candidates = getCandidates(solution, row, col);
          
          // Hiç aday yoksa bu yol çıkmaz sokak
          if (candidates.length === 0) return false;
          
          // Daha az adaya sahip hücre bulduk mu?
          if (candidates.length < minCandidates) {
            minCandidates = candidates.length;
            bestCell = { row, col };
          }
        }
      }
    }
    
    // Boş hücre kalmadıysa çözüm tamamlandı!
    if (!bestCell) return true;
    
    const { row, col } = bestCell;
    // Adayları karıştır (rastgele çözümler için)
    const candidates = shuffle(getCandidates(solution, row, col));
    
    // Her adayı dene
    for (const num of candidates) {
      // Rakamı yerleştir
      solution[row][col] = num as CellValue;
      
      // Recursive olarak devam et
      if (solve()) return true;
      
      // Bu yol çalışmadı, geri al (backtrack)
      solution[row][col] = 0;
    }
    
    // Hiçbir aday çalışmadı
    return false;
  };
  
  // Çözümü başlat ve sonucu döndür
  return solve() ? solution : null;
};

// -----------------------------------------------------------------------------
// BENZERSİZLİK KONTROLÜ
// -----------------------------------------------------------------------------

/**
 * Bir Sudoku bulmacasının kaç farklı çözümü olduğunu sayar
 * Benzersizlik kontrolü için kullanılır
 * 
 * @param grid - Kontrol edilecek grid
 * @param limit - Maksimum sayılacak çözüm sayısı (performans için)
 * @returns Bulunan çözüm sayısı
 */
const countSolutions = (grid: SudokuGrid, limit: number = 2): number => {
  // Grid'in kopyasını oluştur
  const copy = grid.map(row => [...row]) as SudokuGrid;
  let count = 0;  // Bulunan çözüm sayacı
  
  /**
   * Recursive çözüm sayma fonksiyonu
   */
  const solve = (): boolean => {
    // Limit'e ulaştıysak dur (birden fazla çözüm var demek)
    if (count >= limit) return true;
    
    // İlk boş hücreyi bul
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (copy[row][col] === 0) {
          // Tüm olası rakamları dene
          for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(copy, row, col, num)) {
              copy[row][col] = num as CellValue;
              solve();  // Recursive devam
              copy[row][col] = 0;  // Backtrack
            }
          }
          return false;  // Bu hücre için tüm seçenekler denendi
        }
      }
    }
    
    // Boş hücre yok = bir çözüm bulundu
    count++;
    return true;
  };
  
  solve();
  return count;
};

// -----------------------------------------------------------------------------
// TAM GRİD ÜRETİMİ
// -----------------------------------------------------------------------------

/**
 * Tamamen dolu ve geçerli bir Sudoku grid'i üretir
 * Bu grid daha sonra hücreler kaldırılarak bulmacaya dönüştürülür
 * 
 * @returns Dolu 9x9 Sudoku grid'i
 */
const generateCompleteGrid = (): SudokuGrid => {
  // Boş grid oluştur (tüm hücreler 0)
  const grid: SudokuGrid = Array(GRID_SIZE)
    .fill(null)
    .map(() => Array(GRID_SIZE).fill(0) as CellValue[]);
  
  // OPTİMİZASYON: Önce köşegen kutuları doldur
  // Bu kutular birbirini etkilemez, bu yüzden hızlıca doldurulabilir
  for (let box = 0; box < GRID_SIZE; box += BOX_SIZE) {
    // 1-9 rakamlarını karıştır
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    let idx = 0;
    
    // 3x3 kutuyu doldur
    for (let r = 0; r < BOX_SIZE; r++) {
      for (let c = 0; c < BOX_SIZE; c++) {
        grid[box + r][box + c] = nums[idx++] as CellValue;
      }
    }
  }
  
  // Kalan hücreleri backtracking ile doldur
  // Başarısız olursa (çok nadir) yeniden dene
  return solveSudoku(grid) || generateCompleteGrid();
};

// -----------------------------------------------------------------------------
// ZORLUK AYARLARI
// -----------------------------------------------------------------------------

/**
 * Her zorluk seviyesi için kaldırılacak hücre sayısı aralıkları
 */
const DIFFICULTY_SETTINGS: Record<Difficulty, { min: number; max: number }> = {
  easy: { min: 36, max: 42 },     // Kolay: 36-42 boş hücre
  medium: { min: 46, max: 52 },   // Orta: 46-52 boş hücre
  hard: { min: 53, max: 58 },     // Zor: 53-58 boş hücre
  expert: { min: 59, max: 64 },   // Uzman: 59-64 boş hücre
};

/**
 * Simetrik pozisyonları hesaplar
 * Profesyonel Sudoku bulmacaları genellikle simetrik tasarıma sahiptir
 * 
 * @param row - Satır indeksi
 * @param col - Sütun indeksi
 * @returns Simetrik pozisyon çiftleri (180° rotasyon)
 */
const getSymmetricPositions = (row: number, col: number): [number, number][] => {
  return [
    [row, col],           // Orijinal pozisyon
    [8 - row, 8 - col],   // 180° döndürülmüş pozisyon
  ];
};

// -----------------------------------------------------------------------------
// BULMACA ÜRETİMİ
// -----------------------------------------------------------------------------

/**
 * Belirtilen zorlukta benzersiz çözümlü bir Sudoku bulmacası üretir
 * 
 * @param difficulty - İstenen zorluk seviyesi
 * @returns Bulmaca ve çözümü içeren obje
 */
export const generatePuzzle = (
  difficulty: Difficulty
): { puzzle: SudokuGrid; solution: SudokuGrid } => {
  // Önce tam dolu bir grid üret
  const solution = generateCompleteGrid();
  
  // Çözümün kopyasını al (bulmaca olarak kullanılacak)
  const puzzle = solution.map(row => [...row]) as SudokuGrid;
  
  // Zorluk ayarlarını al
  const { min, max } = DIFFICULTY_SETTINGS[difficulty];
  
  // Kaldırılacak hücre sayısını rastgele belirle
  const cellsToRemove = min + Math.floor(Math.random() * (max - min + 1));
  
  // Simetrik kaldırma için pozisyon listesi oluştur
  // Sadece üst yarıyı kullanıyoruz (simetri için)
  const positions: [number, number][] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      // Orta satırda sadece sol yarıyı al (simetri tekrarını önle)
      if (row === 4 && col > 4) continue;
      positions.push([row, col]);
    }
  }
  
  // Pozisyonları karıştır (rastgele kaldırma sırası)
  const shuffledPositions = shuffle(positions);
  let removed = 0;  // Kaldırılan hücre sayacı
  
  // Hedef sayıya ulaşana kadar hücre kaldır
  for (const [row, col] of shuffledPositions) {
    if (removed >= cellsToRemove) break;
    
    // Simetrik pozisyonları al
    const symmetricPos = getSymmetricPositions(row, col);
    const backup: { pos: [number, number]; val: CellValue }[] = [];
    
    // Simetrik hücreleri geçici olarak kaldır ve yedekle
    for (const [r, c] of symmetricPos) {
      if (puzzle[r][c] !== 0) {
        backup.push({ pos: [r, c], val: puzzle[r][c] });
        puzzle[r][c] = 0;
      }
    }
    
    // BENZERSİZLİK KONTROLÜ
    // Kaldırma sonrası hala tek çözüm var mı?
    if (countSolutions(puzzle) !== 1) {
      // Birden fazla çözüm oluştu, hücreleri geri koy
      for (const { pos: [r, c], val } of backup) {
        puzzle[r][c] = val;
      }
    } else {
      // Tek çözüm korundu, kaldırma başarılı
      removed += backup.length;
    }
  }
  
  return { puzzle, solution };
};

// -----------------------------------------------------------------------------
// DOĞRULAMA FONKSİYONLARI
// -----------------------------------------------------------------------------

/**
 * Mevcut tahta durumunu çözümle karşılaştırarak hataları bulur
 * 
 * @param board - Mevcut oyun tahtası
 * @param solution - Doğru çözüm
 * @returns Hata matrisi (true = hatalı hücre)
 */
export const validateBoard = (
  board: SudokuGrid,
  solution: SudokuGrid
): boolean[][] => {
  // Hata matrisi oluştur (başlangıçta tüm hücreler hatasız)
  const errors: boolean[][] = Array(GRID_SIZE)
    .fill(null)
    .map(() => Array(GRID_SIZE).fill(false));
  
  // Her hücreyi kontrol et
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      // Dolu hücre çözümle eşleşmiyor mu?
      if (board[row][col] !== 0 && board[row][col] !== solution[row][col]) {
        errors[row][col] = true;
      }
    }
  }
  
  return errors;
};

/**
 * Bulmacının tamamlanıp tamamlanmadığını kontrol eder
 * 
 * @param board - Kontrol edilecek tahta
 * @returns Tüm hücreler dolu mu?
 */
export const isPuzzleComplete = (board: SudokuGrid): boolean => {
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      // Boş hücre varsa tamamlanmamış
      if (board[row][col] === 0) return false;
    }
  }
  // Tüm hücreler dolu
  return true;
};
