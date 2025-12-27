/**
 * =============================================================================
 * RENK PALETLERİ
 * =============================================================================
 * Bu dosya, uygulamanın light ve dark tema renk paletlerini tanımlar.
 * Modern, göz yormayan ve profesyonel bir görünüm için tasarlanmıştır.
 * 
 * Tasarım Prensipleri:
 * - Yüksek kontrast ama göz yormayan tonlar
 * - Tutarlı renk hiyerarşisi
 * - Erişilebilirlik standartlarına uygunluk
 */

// =============================================================================
// AÇIK TEMA (LIGHT MODE)
// =============================================================================

export const lightColors = {
  // ----- ARKA PLAN RENKLERİ -----
  background: '#FAFBFC',        // Ana arka plan - Sıcak off-white
  surface: '#FFFFFF',           // Kart/modal arka planı - Saf beyaz
  surfaceVariant: '#F3F4F6',    // Alternatif yüzey - Hafif gri
  surfaceElevated: '#FFFFFF',   // Yükseltilmiş yüzey (shadow ile)
  
  // ----- GRID RENKLERİ -----
  gridBorder: '#1E293B',        // Ana grid çerçevesi - Koyu lacivert
  cellBorder: '#E2E8F0',        // Hücre arası çizgiler - Açık gri
  cellBackground: '#FFFFFF',    // Normal hücre arka planı
  cellBackgroundSelected: '#DBEAFE',      // Seçili hücre - Açık mavi
  cellBackgroundHighlight: '#FEF3C7',     // Vurgulanan satır/sütun - Açık sarı
  cellBackgroundSameNumber: '#E0E7FF',    // Aynı rakam vurgusu - Açık indigo
  cellBackgroundError: '#FEE2E2',         // Hatalı hücre - Açık kırmızı
  cellBackgroundOriginal: '#F8FAFC',      // Başlangıç hücresi - Çok açık gri
  cellBackgroundHint: '#D1FAE5',          // İpucu hücresi - Açık yeşil
  
  // ----- METİN RENKLERİ -----
  textPrimary: '#0F172A',       // Ana metin - Koyu lacivert
  textSecondary: '#64748B',     // İkincil metin - Orta gri
  textOriginal: '#1E40AF',      // Başlangıç rakamları - Koyu mavi
  textUser: '#3B82F6',          // Kullanıcı girişi - Mavi
  textNotes: '#94A3B8',         // Not rakamları - Açık gri
  textError: '#DC2626',         // Hata metni - Kırmızı
  textSuccess: '#059669',       // Başarı metni - Yeşil
  
  // ----- MARKA RENKLERİ -----
  primary: '#3B82F6',           // Ana marka rengi - Mavi
  primaryLight: '#60A5FA',      // Açık varyant
  primaryDark: '#2563EB',       // Koyu varyant
  secondary: '#8B5CF6',         // İkincil renk - Mor
  accent: '#F59E0B',            // Vurgu rengi - Turuncu
  
  // ----- DURUM RENKLERİ -----
  success: '#10B981',           // Başarı - Yeşil
  warning: '#F59E0B',           // Uyarı - Turuncu
  error: '#EF4444',             // Hata - Kırmızı
  
  // ----- BUTON RENKLERİ -----
  buttonBackground: '#F1F5F9',          // Normal buton arka planı
  buttonBackgroundActive: '#3B82F6',    // Aktif buton arka planı
  buttonBackgroundPressed: '#E2E8F0',   // Basılı buton arka planı
  buttonText: '#475569',                // Normal buton metni
  buttonTextActive: '#FFFFFF',          // Aktif buton metni
  
  // ----- EFEKT RENKLERİ -----
  shadow: 'rgba(15, 23, 42, 0.08)',     // Gölge rengi
  overlay: 'rgba(15, 23, 42, 0.4)',     // Modal overlay
  
  // ----- GRADIENT RENKLERİ -----
  gradientStart: '#3B82F6',     // Gradient başlangıç - Mavi
  gradientEnd: '#8B5CF6',       // Gradient bitiş - Mor
};

// =============================================================================
// KOYU TEMA (DARK MODE)
// =============================================================================

export const darkColors = {
  // ----- ARKA PLAN RENKLERİ -----
  background: '#0F172A',        // Ana arka plan - Derin lacivert
  surface: '#1E293B',           // Kart/modal arka planı - Koyu slate
  surfaceVariant: '#334155',    // Alternatif yüzey - Orta slate
  surfaceElevated: '#1E293B',   // Yükseltilmiş yüzey
  
  // ----- GRID RENKLERİ -----
  gridBorder: '#475569',        // Ana grid çerçevesi - Orta gri
  cellBorder: '#334155',        // Hücre arası çizgiler - Koyu gri
  cellBackground: '#1E293B',    // Normal hücre arka planı
  cellBackgroundSelected: '#1E3A5F',      // Seçili hücre - Koyu mavi
  cellBackgroundHighlight: '#422006',     // Vurgulanan satır/sütun - Koyu sarı
  cellBackgroundSameNumber: '#312E81',    // Aynı rakam vurgusu - Koyu indigo
  cellBackgroundError: '#450A0A',         // Hatalı hücre - Koyu kırmızı
  cellBackgroundOriginal: '#0F172A',      // Başlangıç hücresi - En koyu
  cellBackgroundHint: '#064E3B',          // İpucu hücresi - Koyu yeşil
  
  // ----- METİN RENKLERİ -----
  textPrimary: '#F1F5F9',       // Ana metin - Açık gri
  textSecondary: '#94A3B8',     // İkincil metin - Orta gri
  textOriginal: '#93C5FD',      // Başlangıç rakamları - Açık mavi
  textUser: '#60A5FA',          // Kullanıcı girişi - Mavi
  textNotes: '#64748B',         // Not rakamları - Koyu gri
  textError: '#F87171',         // Hata metni - Açık kırmızı
  textSuccess: '#34D399',       // Başarı metni - Açık yeşil
  
  // ----- MARKA RENKLERİ -----
  primary: '#60A5FA',           // Ana marka rengi - Açık mavi
  primaryLight: '#93C5FD',      // Açık varyant
  primaryDark: '#3B82F6',       // Koyu varyant
  secondary: '#A78BFA',         // İkincil renk - Açık mor
  accent: '#FBBF24',            // Vurgu rengi - Açık turuncu
  
  // ----- DURUM RENKLERİ -----
  success: '#34D399',           // Başarı - Açık yeşil
  warning: '#FBBF24',           // Uyarı - Açık turuncu
  error: '#F87171',             // Hata - Açık kırmızı
  
  // ----- BUTON RENKLERİ -----
  buttonBackground: '#334155',          // Normal buton arka planı
  buttonBackgroundActive: '#3B82F6',    // Aktif buton arka planı
  buttonBackgroundPressed: '#475569',   // Basılı buton arka planı
  buttonText: '#CBD5E1',                // Normal buton metni
  buttonTextActive: '#FFFFFF',          // Aktif buton metni
  
  // ----- EFEKT RENKLERİ -----
  shadow: 'rgba(0, 0, 0, 0.3)',         // Gölge rengi
  overlay: 'rgba(0, 0, 0, 0.6)',        // Modal overlay
  
  // ----- GRADIENT RENKLERİ -----
  gradientStart: '#3B82F6',     // Gradient başlangıç - Mavi
  gradientEnd: '#8B5CF6',       // Gradient bitiş - Mor
};

// =============================================================================
// TİP EXPORT
// =============================================================================

/**
 * Renk teması tipi
 * Her iki tema da aynı yapıya sahip olmalı
 */
export type ColorTheme = typeof lightColors;
