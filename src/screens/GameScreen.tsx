/**
 * =============================================================================
 * ANA OYUN EKRANI
 * =============================================================================
 * Uygulamanın ana ekranı. Tüm oyun bileşenlerini bir araya getirir.
 * 
 * İçerik:
 * - Header (zorluk, süre, istatistikler)
 * - Sudoku Grid (9x9 tahta)
 * - Action Bar (undo, redo, sil, not, ipucu)
 * - Number Pad (1-9 rakam seçimi)
 * - Modaller (yeni oyun, ayarlar, ipucu, tamamlama)
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Grid,
  NumberPad,
  ActionBar,
  Header,
  HintModal,
  NewGameModal,
  SettingsModal,
  CompletionModal,
  SplashScreen,
} from '../components';
import { useGameStore } from '../store/gameStore';
import { useThemeStore } from '../store/themeStore';

// -----------------------------------------------------------------------------
// ANA EKRAN BİLEŞENİ
// -----------------------------------------------------------------------------

export const GameScreen: React.FC = () => {
  // ----- LOCAL STATE -----
  const [showSplash, setShowSplash] = useState(true);           // Splash screen görünürlüğü
  const [showNewGameModal, setShowNewGameModal] = useState(false);  // Yeni oyun modalı
  const [showSettingsModal, setShowSettingsModal] = useState(false); // Ayarlar modalı
  
  // ----- STORE HOOK'LARI -----
  const { board } = useGameStore();
  const { theme, mode } = useThemeStore();
  const { colors } = theme;

  // ----- SPLASH SCREEN BİTİŞ HANDLER'I -----
  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  // ----- İLK YÜKLEMEde YENİ OYUN KONTROLÜ -----
  // Tahta boşsa (ilk açılış) yeni oyun modalını göster
  useEffect(() => {
    if (!showSplash) {
      // Tüm hücreler boş ve orijinal değilse tahta boş demektir
      const isEmpty = board.every((row) =>
        row.every((cell) => cell.value === 0 && !cell.isOriginal)
      );
      if (isEmpty) {
        setShowNewGameModal(true);
      }
    }
  }, [showSplash]);

  // ----- MENU BUTONU HANDLER'I -----
  const handleMenuPress = useCallback(() => {
    setShowNewGameModal(true);
  }, []);

  // ----- AYARLAR BUTONU HANDLER'I -----
  const handleSettingsPress = useCallback(() => {
    setShowSettingsModal(true);
  }, []);

  // ----- TAMAMLAMA SONRASI YENİ OYUN -----
  const handleNewGameFromCompletion = useCallback(() => {
    setShowNewGameModal(true);
  }, []);

  // ----- STİLLER -----
  const styles = useMemo(
    () =>
      StyleSheet.create({
        // Ana container - SafeAreaView ile sarılı
        container: {
          flex: 1,
          backgroundColor: colors.background,
        },
        // İçerik alanı
        content: {
          flex: 1,
          paddingHorizontal: 16,
        },
        // Grid container
        gridContainer: {
          paddingHorizontal: 4,
          marginBottom: 32,
        },
        // Kontroller container (action bar + number pad)
        controlsContainer: {
          marginTop: 'auto',  // Alt kısma yapıştır
          paddingBottom: 24,
          gap: 20,  // Elemanlar arası boşluk
        },
      }),
    [colors]
  );

  // ----- SPLASH SCREEN -----
  // Animasyon tamamlanana kadar splash göster
  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // ----- ANA EKRAN RENDER -----
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Status bar ayarları - tema moduna göre */}
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      
      {/* Üst bilgi çubuğu */}
      <Header onMenuPress={handleMenuPress} onSettingsPress={handleSettingsPress} />
      
      {/* Ana içerik */}
      <View style={styles.content}>
        {/* Sudoku Grid */}
        <View style={styles.gridContainer}>
          <Grid />
        </View>
        
        {/* Kontroller */}
        <View style={styles.controlsContainer}>
          {/* Aksiyon butonları (undo, redo, sil, not, ipucu) */}
          <ActionBar />
          {/* Rakam seçim paneli */}
          <NumberPad />
        </View>
      </View>

      {/* ===== MODALLER ===== */}
      
      {/* İpucu modalı - ipucu istendiğinde gösterilir */}
      <HintModal />
      
      {/* Yeni oyun modalı - zorluk seçimi */}
      <NewGameModal
        visible={showNewGameModal}
        onClose={() => setShowNewGameModal(false)}
      />
      
      {/* Ayarlar modalı - tema, giriş modu, yardımcılar */}
      <SettingsModal
        visible={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
      
      {/* Tamamlama modalı - oyun bittiğinde kutlama */}
      <CompletionModal onNewGame={handleNewGameFromCompletion} />
    </SafeAreaView>
  );
};
