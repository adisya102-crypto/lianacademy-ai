# Lian Academy Tracking

Starter teknis terpisah untuk aplikasi peta Android/iOS. Folder ini tidak mengubah proyek LianAcademy AI di root repo.

## Status
Fondasi kode dan dokumentasi awal. Belum berupa APK/IPA dan belum layak untuk navigasi kapal operasional.

## Stack
- React Native
- MapLibre React Native
- Sumber peta demo untuk pengembangan saja

## Langkah berikutnya
1. Buat proyek React Native Community CLI bernama LianAcademyTracking.
2. Pasang MapLibre mengikuti panduan resmi: https://maplibre.org/maplibre-react-native/docs/setup/getting-started/
3. Salin App.tsx dan src/MapScreen.tsx ke proyek.
4. Build dan uji di Android; konfigurasi iOS memerlukan toolchain Apple/macOS atau layanan build yang mendukung iOS.

## Keselamatan dan data
Style peta contoh bukan ENC dan tidak boleh dipakai untuk navigasi, penentuan rute aman, atau keputusan keselamatan. Sebelum penggunaan maritim, integrasikan ENC resmi berlisensi dan tervalidasi, data kedalaman serta bahaya yang sesuai, dan data AIS dari penyedia sah. Tampilkan waktu pembaruan dan kualitas data.
