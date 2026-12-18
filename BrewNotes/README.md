# BrewNotes

Aplikasi jurnal resep kopi berbasis Expo / React Native untuk Android.

## Persyaratan
- Node.js 22.13.x atau versi LTS yang kompatibel dengan Expo SDK 58.
- Koneksi internet saat instalasi dependency pertama kali.
- Expo Go di perangkat Android yang mendukung SDK 58.

## Menjalankan
1. Ekstrak ZIP.
2. Buka folder `BrewNotes` (folder yang berisi `package.json`) di VS Code.
3. Jalankan `JALANKAN_BREWNOTES.bat`, atau buka terminal pada folder tersebut dan jalankan:
   ```bash
   npm install
   npx expo start -c
   ```
4. Scan QR code dengan Expo Go.

## Stack
- Expo SDK 58.1.4
- React 19.3.0
- React Native 0.88.1 (rilis stabil, bukan release candidate)
- AsyncStorage 2.2.0 untuk menyimpan resep secara lokal.

## Fitur
- Tambah, lihat, edit, dan hapus resep.
- Kategori dan pencarian resep.
- Favorit.
- Penyimpanan lokal agar data resep tetap tersedia setelah aplikasi ditutup.

## Pemeriksaan versi
Setelah `npm install`, jalankan `npx expo install --check` untuk memeriksa kompatibilitas dependency Expo.
