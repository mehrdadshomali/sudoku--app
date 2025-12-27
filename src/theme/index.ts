/**
 * =============================================================================
 * TEMA KONFİGÜRASYONU
 * =============================================================================
 * Bu dosya, tema sisteminin ana yapılandırmasını içerir.
 * Renkler, spacing, typography ve border radius değerlerini birleştirir.
 */

import { lightColors, darkColors, ColorTheme } from './colors';
import { ThemeMode } from '../types';

// -----------------------------------------------------------------------------
// TEMA ARAYÜZÜ
// -----------------------------------------------------------------------------

/**
 * Tam tema objesi yapısı
 * Tüm stil değerlerini içerir
 */
export interface Theme {
  colors: ColorTheme;           // Renk paleti
  spacing: typeof spacing;      // Boşluk değerleri
  typography: typeof typography; // Yazı tipi stilleri
  borderRadius: typeof borderRadius; // Köşe yuvarlaklıkları
}

// -----------------------------------------------------------------------------
// SPACING (BOŞLUK) DEĞERLERİ
// -----------------------------------------------------------------------------

/**
 * Tutarlı boşluk sistemi
 * 4px tabanlı ölçekleme (4, 8, 16, 24, 32, 48)
 */
export const spacing = {
  xs: 4,    // Çok küçük - ince ayarlar için
  sm: 8,    // Küçük - iç boşluklar
  md: 16,   // Orta - standart padding/margin
  lg: 24,   // Büyük - bölüm araları
  xl: 32,   // Çok büyük - ana bölümler
  xxl: 48,  // En büyük - sayfa kenarları
};

// -----------------------------------------------------------------------------
// TİPOGRAFİ (YAZI TİPİ) STİLLERİ
// -----------------------------------------------------------------------------

/**
 * Yazı tipi stilleri
 * fontSize ve fontWeight kombinasyonları
 */
export const typography = {
  // Hücre değeri - Grid içindeki rakamlar
  cellValue: {
    fontSize: 24,
    fontWeight: '600' as const,  // Semi-bold
  },
  // Hücre notları - Küçük aday rakamlar
  cellNotes: {
    fontSize: 10,
    fontWeight: '400' as const,  // Normal
  },
  // Buton metni
  button: {
    fontSize: 18,
    fontWeight: '500' as const,  // Medium
  },
  // Başlık
  title: {
    fontSize: 28,
    fontWeight: '700' as const,  // Bold
  },
  // Alt başlık
  subtitle: {
    fontSize: 18,
    fontWeight: '500' as const,  // Medium
  },
  // Gövde metni
  body: {
    fontSize: 16,
    fontWeight: '400' as const,  // Normal
  },
  // Küçük metin / açıklama
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,  // Normal
  },
};

// -----------------------------------------------------------------------------
// BORDER RADIUS (KÖŞE YUVARLAKLIKLARI)
// -----------------------------------------------------------------------------

/**
 * Köşe yuvarlaklık değerleri
 * Tutarlı UI için standart değerler
 */
export const borderRadius = {
  sm: 4,      // Küçük - input, badge
  md: 8,      // Orta - buton, kart
  lg: 12,     // Büyük - modal, panel
  xl: 16,     // Çok büyük - büyük kartlar
  full: 9999, // Tam yuvarlak - avatar, pill
};

// -----------------------------------------------------------------------------
// TEMA FABRİKA FONKSİYONU
// -----------------------------------------------------------------------------

/**
 * Belirtilen moda göre tema objesi oluşturur
 * 
 * @param mode - Tema modu ('light' | 'dark')
 * @returns Tam tema objesi
 */
export const getTheme = (mode: ThemeMode): Theme => ({
  // Moda göre renk paletini seç
  colors: mode === 'light' ? lightColors : darkColors,
  // Diğer değerler her iki temada da aynı
  spacing,
  typography,
  borderRadius,
});

// -----------------------------------------------------------------------------
// EXPORT'LAR
// -----------------------------------------------------------------------------

// Renk paletlerini dışa aktar
export { lightColors, darkColors };

// Tip tanımını dışa aktar
export type { ColorTheme };
