# Aplikasi Android prototipe

Build APK otomatis tersedia melalui GitHub Actions workflow **Build Android APK**.

## Cara menjalankan build
1. Buka tab Actions di repository GitHub.
2. Pilih **Build Android APK**.
3. Tekan **Run workflow** atau tunggu workflow berjalan setelah perubahan file.
4. Jika status selesai sukses, buka run tersebut dan unduh artifact **LianAcademyTracking-Android-debug**.

APK ini adalah build debug untuk pengujian, bukan rilis Play Store.

## Catatan
- Peta memakai style demo OpenFreeMap; cek ketentuan layanan dan ganti dengan sumber berlisensi sebelum distribusi.
- Peta ini bukan ENC dan tidak boleh dipakai untuk navigasi kapal.
- AIS, GPS kapal, data kedalaman, rute, dan bahaya navigasi belum diimplementasikan.
- iOS membutuhkan build dan penandatanganan Apple tersendiri.
