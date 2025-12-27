/**
 * =============================================================================
 * TEMA STATE YÖNETİMİ
 * =============================================================================
 * Bu dosya, uygulamanın tema (dark/light mode) state'ini yönetir.
 * Zustand ile persist middleware kullanılarak tema tercihi kalıcı olarak saklanır.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode } from '../types';
import { Theme, getTheme } from '../theme';

// -----------------------------------------------------------------------------
// STORE TİP TANIMI
// -----------------------------------------------------------------------------

/**
 * Tema store'unun tip tanımı
 */
interface ThemeStore {
  mode: ThemeMode;           // Aktif tema modu ('light' | 'dark')
  theme: Theme;              // Tema objesi (renkler, spacing, typography)
  toggleTheme: () => void;   // Tema modunu değiştirir
  setTheme: (mode: ThemeMode) => void;  // Belirli bir temayı ayarlar
}

// -----------------------------------------------------------------------------
// ZUSTAND STORE
// -----------------------------------------------------------------------------

export const useThemeStore = create<ThemeStore>()(
  // persist middleware: Tema tercihini AsyncStorage'a kaydeder
  persist(
    (set) => ({
      // ===== BAŞLANGIÇ STATE =====
      mode: 'light',              // Varsayılan: Açık tema
      theme: getTheme('light'),   // Tema objesi
      
      // ===== ACTIONS =====
      
      /**
       * Tema modunu toggle eder (light <-> dark)
       * Mevcut mod light ise dark'a, dark ise light'a geçer
       */
      toggleTheme: () =>
        set((state) => {
          // Yeni modu belirle
          const newMode = state.mode === 'light' ? 'dark' : 'light';
          // Yeni tema objesini oluştur ve state'i güncelle
          return { mode: newMode, theme: getTheme(newMode) };
        }),
      
      /**
       * Belirli bir tema modunu ayarlar
       * @param mode - Ayarlanacak tema modu
       */
      setTheme: (mode) =>
        set({ mode, theme: getTheme(mode) }),
    }),
    {
      // Persist konfigürasyonu
      name: 'theme-storage',  // AsyncStorage key'i
      storage: createJSONStorage(() => AsyncStorage),
      
      // Sadece mode'u kaydet (theme objesi her seferinde yeniden oluşturulur)
      partialize: (state) => ({ mode: state.mode }),
      
      /**
       * Rehydration callback
       * AsyncStorage'dan veri yüklendiğinde çağrılır
       * Theme objesini mode'a göre yeniden oluşturur
       */
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Kaydedilmiş mode'a göre theme objesini oluştur
          state.theme = getTheme(state.mode);
        }
      },
    }
  )
);
