/**
 * =============================================================================
 * UYGULAMA GİRİŞ NOKTASI (APP.TSX)
 * =============================================================================
 * React Native uygulamasının ana giriş dosyası.
 * 
 * Yapı:
 * - SafeAreaProvider: Güvenli alan yönetimi (notch, home indicator)
 * - GameScreen: Ana oyun ekranı
 * 
 * Not: Zustand store'ları otomatik olarak bileşenler içinde kullanılır,
 * ayrı bir Provider sarmalayıcısına gerek yoktur.
 */

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameScreen } from './src/screens';

/**
 * Ana uygulama bileşeni
 * Tüm uygulamayı SafeAreaProvider ile sarar
 */
export default function App() {
  return (
    // SafeAreaProvider: iOS notch ve Android status bar için güvenli alan sağlar
    <SafeAreaProvider>
      {/* Ana oyun ekranı */}
      <GameScreen />
    </SafeAreaProvider>
  );
}
