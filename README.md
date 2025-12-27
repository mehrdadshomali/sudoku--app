# 🧩 Advanced Sudoku

<div align="center">

![Sudoku Logo](https://img.shields.io/badge/SUDOKU-Master%20Your%20Mind-3B82F6?style=for-the-badge&labelColor=1E293B)

**Profesyonel, yüksek performanslı ve modern bir Sudoku deneyimi**

[![React Native](https://img.shields.io/badge/React%20Native-0.76-61DAFB?style=flat-square&logo=react)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?style=flat-square&logo=expo)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Zustand](https://img.shields.io/badge/Zustand-5.0-orange?style=flat-square)](https://zustand-demo.pmnd.rs/)

[Özellikler](#-özellikler) • [Kurulum](#-kurulum) • [Mimari](#-mimari) • [Ekran Görüntüleri](#-ekran-görüntüleri)

</div>

---

## ✨ Özellikler

### 🎮 Oyun Motoru
- **4 Zorluk Seviyesi**: Kolay, Orta, Zor ve Uzman modları
- **Benzersiz Çözümler**: Backtracking algoritması ile garanti edilmiş tek çözümlü bulmacalar
- **Simetrik Tasarım**: Profesyonel görünüm için simetrik hücre boşaltma

### 🧠 Akıllı Özellikler
- **Not Alma (Pencil Marks)**: Hücrelere aday rakamları yazabilme
- **Otomatik Not Güncelleme**: Rakam yerleştirildiğinde ilgili notların otomatik temizlenmesi
- **Akıllı İpucu Sistemi**: 
  - Naked Single (Tek Aday)
  - Hidden Single (Gizli Tek)
  - Pointing Pairs (İşaret Eden Çiftler)
- **Hata Denetimi**: Yanlış girişleri anında gösterme (opsiyonel)

### 🎯 Giriş Modları
- **Hücre → Rakam**: Önce hücre seç, sonra rakama bas
- **Rakam → Hücre**: Önce rakam seç, sonra hücrelere yerleştir

### ⏱️ İstatistikler & Takip
- Tamamlama süresi ve en iyi skorlar
- Galibiyet serisi takibi
- Toplam oynama süresi
- Hata ve ipucu sayacı
- AsyncStorage ile kalıcı veri saklama

### 🎨 Tasarım
- **Dark/Light Tema**: Göz yormayan profesyonel renk paletleri
- **Animasyonlu Splash Screen**: Premium giriş deneyimi
- **Haptic Feedback**: Dokunsal geri bildirim
- **Responsive UI**: Tüm ekran boyutlarına uyumlu

### 🔄 Oyun Kontrolleri
- **Sınırsız Undo/Redo**: Hamle geçmişi desteği
- **Pause/Resume**: Oyunu duraklatma
- **Otomatik Not Doldurma**: Tek tıkla tüm notları hesaplama

---

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn
- Expo Go uygulaması (iOS/Android)

### Adımlar

```bash
# Projeyi klonla
git clone <repo-url>
cd advanced-sudoku

# Bağımlılıkları yükle
npm install

# Expo'yu başlat
npx expo start
```

### Çalıştırma Seçenekleri

| Komut | Açıklama |
|-------|----------|
| `npx expo start` | Expo Dev Server'ı başlat |
| `npx expo start --ios` | iOS Simulator'da aç |
| `npx expo start --android` | Android Emulator'da aç |
| `npx expo start --web` | Web tarayıcıda aç |

---

## 🏗️ Mimari

### Proje Yapısı

```
advanced-sudoku/
├── App.tsx                    # Ana uygulama entry point
├── src/
│   ├── components/            # React Native bileşenleri
│   │   ├── Cell.tsx          # Tekil hücre bileşeni
│   │   ├── Grid.tsx          # 9x9 Sudoku grid'i
│   │   ├── NumberPad.tsx     # Rakam seçim paneli
│   │   ├── ActionBar.tsx     # Aksiyon butonları
│   │   ├── Header.tsx        # Üst bilgi çubuğu
│   │   ├── Timer.tsx         # Süre sayacı
│   │   ├── SplashScreen.tsx  # Animasyonlu giriş ekranı
│   │   ├── NewGameModal.tsx  # Yeni oyun modalı
│   │   ├── SettingsModal.tsx # Ayarlar modalı
│   │   ├── HintModal.tsx     # İpucu modalı
│   │   └── CompletionModal.tsx # Tamamlama kutlaması
│   │
│   ├── engine/               # Sudoku algoritmaları
│   │   ├── generator.ts      # Puzzle üretimi & çözümü
│   │   └── hints.ts          # İpucu algoritmaları
│   │
│   ├── store/                # State management
│   │   ├── gameStore.ts      # Oyun durumu (Zustand)
│   │   └── themeStore.ts     # Tema yönetimi
│   │
│   ├── theme/                # Tasarım sistemi
│   │   ├── colors.ts         # Renk paletleri
│   │   └── index.ts          # Tema konfigürasyonu
│   │
│   ├── screens/              # Ekranlar
│   │   └── GameScreen.tsx    # Ana oyun ekranı
│   │
│   └── types/                # TypeScript tipleri
│       └── index.ts          # Tip tanımlamaları
│
├── package.json
└── tsconfig.json
```

### Teknoloji Stack'i

| Teknoloji | Kullanım Amacı |
|-----------|----------------|
| **React Native** | Cross-platform mobil geliştirme |
| **Expo** | Geliştirme araçları ve native API'ler |
| **TypeScript** | Tip güvenliği ve kod kalitesi |
| **Zustand** | Hafif ve performanslı state management |
| **AsyncStorage** | Kalıcı veri saklama |
| **Expo Haptics** | Dokunsal geri bildirim |
| **Expo Linear Gradient** | Gradient efektleri |

### Algoritma Detayları

#### Sudoku Üretimi (Backtracking)

```typescript
// MRV (Minimum Remaining Values) heuristic ile optimize edilmiş
const solve = (): boolean => {
  // En az aday sayısına sahip hücreyi bul
  let minCandidates = 10;
  let bestCell = null;
  
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        const candidates = getCandidates(grid, row, col);
        if (candidates.length < minCandidates) {
          minCandidates = candidates.length;
          bestCell = { row, col };
        }
      }
    }
  }
  
  // Backtracking ile çöz
  for (const num of shuffle(candidates)) {
    grid[row][col] = num;
    if (solve()) return true;
    grid[row][col] = 0; // Backtrack
  }
  
  return false;
};
```

#### Benzersizlik Garantisi

Puzzle üretilirken her hücre kaldırıldığında çözüm sayısı kontrol edilir. Birden fazla çözüm oluşursa hücre geri eklenir.

### Performans Optimizasyonları

- **React.memo**: Tüm bileşenler memoize edilmiş
- **useMemo/useCallback**: Gereksiz re-render önleme
- **Zustand selectors**: Granüler state subscription
- **Lazy evaluation**: İpucu hesaplamaları sadece istendiğinde

---

## 📱 Ekran Görüntüleri

### Splash Screen
Animasyonlu giriş ekranı ile premium deneyim.

### Oyun Ekranı
- Temiz ve modern grid tasarımı
- Seçili hücre ve ilgili satır/sütun vurgulama
- Aynı rakamların otomatik vurgulanması

### Yeni Oyun Modalı
- 4 zorluk seviyesi
- Her seviye için en iyi süre gösterimi
- Gradient header tasarımı

### Ayarlar
- Dark/Light tema geçişi
- Giriş modu seçimi
- Oyun yardımcıları toggle'ları

### Tamamlama Ekranı
- Animasyonlu kutlama
- Detaylı istatistikler
- Yeni rekor bildirimi

---

## 🎯 Zorluk Seviyeleri

| Seviye | Boş Hücre | Açıklama |
|--------|-----------|----------|
| 🌱 Kolay | 36-42 | Başlangıç için ideal |
| 🎯 Orta | 46-52 | Dengeli zorluk |
| 🔥 Zor | 53-58 | Deneyimli oyuncular için |
| 💎 Uzman | 59-64 | Gerçek bir meydan okuma |

---

## 🛠️ Geliştirme

### Kod Standartları
- ESLint + Prettier konfigürasyonu
- TypeScript strict mode
- Functional components + Hooks

### Test Etme
```bash
# TypeScript tip kontrolü
npx tsc --noEmit

# Lint kontrolü
npm run lint
```

### Build
```bash
# Production build
npx expo build:android
npx expo build:ios
```

---

## 📄 Lisans

MIT License - Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

<div align="center">

**Keyifli oyunlar! 🎮**

Made with ❤️ using React Native & Expo

</div>
