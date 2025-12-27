/**
 * =============================================================================
 * SPLASH SCREEN (GİRİŞ EKRANI)
 * =============================================================================
 * Uygulama açılışında gösterilen animasyonlu giriş ekranı.
 * Premium bir kullanıcı deneyimi sağlar.
 * 
 * Animasyonlar:
 * 1. Logo scale + fade in
 * 2. Arka plan grid pattern fade in
 * 3. Başlık slide up + fade in
 * 4. Alt başlık fade in
 * 5. Tüm ekran fade out
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Ekran boyutları
const { width, height } = Dimensions.get('window');

// -----------------------------------------------------------------------------
// PROP TİPLERİ
// -----------------------------------------------------------------------------

interface SplashScreenProps {
  onFinish: () => void;  // Animasyon bittiğinde çağrılacak callback
}

// -----------------------------------------------------------------------------
// SPLASH SCREEN BİLEŞENİ
// -----------------------------------------------------------------------------

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  // ----- ANİMASYON DEĞERLERİ -----
  // useRef ile Animated.Value'lar oluştur (re-render'da korunur)
  
  const logoScale = useRef(new Animated.Value(0.3)).current;      // Logo ölçeği (0.3 -> 1)
  const logoOpacity = useRef(new Animated.Value(0)).current;      // Logo opaklığı (0 -> 1)
  const titleOpacity = useRef(new Animated.Value(0)).current;     // Başlık opaklığı
  const titleTranslateY = useRef(new Animated.Value(20)).current; // Başlık Y pozisyonu (20 -> 0)
  const subtitleOpacity = useRef(new Animated.Value(0)).current;  // Alt başlık opaklığı
  const gridOpacity = useRef(new Animated.Value(0)).current;      // Arka plan grid opaklığı
  const fadeOut = useRef(new Animated.Value(1)).current;          // Genel fade out (1 -> 0)

  // ----- ANİMASYON SEKANSINI BAŞLAT -----
  useEffect(() => {
    // Sıralı animasyon zinciri
    Animated.sequence([
      // 1. LOGO: Scale + fade in (paralel)
      Animated.parallel([
        // Spring animasyonu - doğal bounce efekti
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 50,      // Yay gerginliği
          friction: 7,      // Sürtünme
          useNativeDriver: true,  // Native thread'de çalıştır (performans)
        }),
        // Fade in
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      
      // 2. ARKA PLAN GRID: Fade in
      Animated.timing(gridOpacity, {
        toValue: 0.15,  // Hafif görünür
        duration: 300,
        useNativeDriver: true,
      }),
      
      // 3. BAŞLIK: Slide up + fade in (paralel)
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(titleTranslateY, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      
      // 4. ALT BAŞLIK: Fade in
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      
      // 5. BEKLEme süresi
      Animated.delay(800),
      
      // 6. TÜM EKRAN: Fade out
      Animated.timing(fadeOut, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Animasyon tamamlandığında callback'i çağır
      onFinish();
    });
  }, []);

  // ----- LOGO GRID RENDER -----
  // Mini Sudoku grid'i logo olarak kullanılır
  const renderLogoGrid = () => {
    // Dekoratif Sudoku deseni (köşelerde ve ortada rakamlar)
    const cells = [
      [9, 0, 0, 0, 5, 0, 0, 0, 1],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [5, 0, 0, 0, 0, 0, 0, 0, 5],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 0, 0, 0, 5, 0, 0, 0, 9],
    ];

    return (
      <View style={styles.logoGrid}>
        {cells.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.logoRow}>
            {row.map((cell, colIndex) => (
              <View
                key={`${rowIndex}-${colIndex}`}
                style={[
                  styles.logoCell,
                  {
                    // 3x3 kutu kenarları için kalın çizgi
                    borderRightWidth: (colIndex + 1) % 3 === 0 && colIndex !== 8 ? 2 : 0.5,
                    borderBottomWidth: (rowIndex + 1) % 3 === 0 && rowIndex !== 8 ? 2 : 0.5,
                  },
                ]}
              >
                {/* Sadece 0 olmayan hücrelerde rakam göster */}
                {cell !== 0 && (
                  <Text style={styles.logoCellText}>{cell}</Text>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  // ----- ARKA PLAN GRID PATTERN -----
  // Dekoratif çizgi deseni
  const renderBackgroundGrid = () => {
    const lines = [];
    const spacing = 40;  // Çizgiler arası mesafe
    
    // Dikey çizgiler
    for (let i = 0; i < width / spacing + 1; i++) {
      lines.push(
        <View
          key={`v-${i}`}
          style={[styles.gridLine, styles.verticalLine, { left: i * spacing }]}
        />
      );
    }
    
    // Yatay çizgiler
    for (let i = 0; i < height / spacing + 1; i++) {
      lines.push(
        <View
          key={`h-${i}`}
          style={[styles.gridLine, styles.horizontalLine, { top: i * spacing }]}
        />
      );
    }
    
    return (
      <Animated.View style={[styles.backgroundGrid, { opacity: gridOpacity }]}>
        {lines}
      </Animated.View>
    );
  };

  // ----- RENDER -----
  return (
    <Animated.View style={[styles.container, { opacity: fadeOut }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Gradient arka plan */}
      <LinearGradient
        colors={['#1E293B', '#0F172A', '#020617']}  // Koyu lacivert tonları
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Arka plan grid deseni */}
        {renderBackgroundGrid()}
        
        {/* Ana içerik */}
        <View style={styles.content}>
          {/* Animasyonlu logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            {renderLogoGrid()}
          </Animated.View>

          {/* Animasyonlu başlık */}
          <Animated.Text
            style={[
              styles.title,
              {
                opacity: titleOpacity,
                transform: [{ translateY: titleTranslateY }],
              },
            ]}
          >
            SUDOKU
          </Animated.Text>

          {/* Animasyonlu alt başlık */}
          <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
            Master Your Mind
          </Animated.Text>
        </View>

        {/* Alt kısım - loading bar */}
        <Animated.View style={[styles.footer, { opacity: subtitleOpacity }]}>
          <View style={styles.loadingBar}>
            <Animated.View style={styles.loadingProgress} />
          </View>
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
};

// -----------------------------------------------------------------------------
// STİLLER
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  // Ana container
  container: {
    flex: 1,
  },
  // Gradient arka plan
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Arka plan grid container
  backgroundGrid: {
    ...StyleSheet.absoluteFillObject,  // Tam ekran kapla
    overflow: 'hidden',
  },
  // Grid çizgisi (ortak)
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',  // Yarı saydam beyaz
  },
  // Dikey çizgi
  verticalLine: {
    width: 1,
    height: '100%',
  },
  // Yatay çizgi
  horizontalLine: {
    width: '100%',
    height: 1,
  },
  // Ana içerik container
  content: {
    alignItems: 'center',
  },
  // Logo container - glow efekti
  logoContainer: {
    marginBottom: 32,
    // Mavi glow efekti
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
  },
  // Logo grid
  logoGrid: {
    width: 140,
    height: 140,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',  // Yarı saydam koyu
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#3B82F6',  // Mavi kenar
    overflow: 'hidden',
  },
  // Logo satırı
  logoRow: {
    flex: 1,
    flexDirection: 'row',
  },
  // Logo hücresi
  logoCell: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: 'rgba(59, 130, 246, 0.3)',  // Yarı saydam mavi
  },
  // Logo hücre metni
  logoCellText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#60A5FA',  // Açık mavi
  },
  // Ana başlık
  title: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 12,  // Geniş harf aralığı
    marginBottom: 8,
  },
  // Alt başlık
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#94A3B8',  // Gri
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  // Alt kısım container
  footer: {
    position: 'absolute',
    bottom: 80,
    width: '60%',
  },
  // Loading bar arka planı
  loadingBar: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  // Loading bar progress
  loadingProgress: {
    height: '100%',
    width: '100%',
    backgroundColor: '#3B82F6',  // Mavi
    borderRadius: 2,
  },
});
