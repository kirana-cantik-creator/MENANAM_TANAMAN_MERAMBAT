# KIRANA KEBUN RAMBAT 1.1.1
Developer: **KIRANA CANTIK** · "Belajar Menanam, Merawat, dan Memanen Tanaman Merambat"

## Mencoba
- Cepat: buka `KIRANA-KEBUN-RAMBAT-mandiri.html` di Chrome (tanpa service worker; tetap offline).
- Mode PWA: `python3 -m http.server 8000` lalu buka `http://localhost:8000`.

## Terbit di GitHub Pages dengan workflow ekstrak ZIP
1. Buat repository (branch `main`).
2. Settings → Pages → Source: **GitHub Actions**.
3. Add file → Create new file, nama `.github/workflows/ekstrak-zip.yml`, tempel isi berkas `ekstrak-zip.yml`, lalu Commit.
4. Add file → Upload files, unggah `KIRANA-KEBUN-RAMBAT.zip`, lalu Commit.
5. Tab Actions: tunggu hijau. ZIP diekstrak ke root, dihapus, lalu situs diterbitkan.

Untuk pembaruan, cukup unggah ZIP baru. Berkas bernama sama akan ditimpa.

## Admin GitHub
Buat token: GitHub → Settings → Developer settings → Fine-grained tokens. Pilih hanya repo aplikasi dan repo backup, izin **Contents: Read and write**, beri masa berlaku.
- **Terbitkan**: tambahan yang dicentang "Terbitkan" ditulis ke `data/konten.json` dan dilihat semua pengguna web.
- **Backup**: hanya ke repo privat. Buat repo itu dengan sebuah README agar branch `main` tersedia.
- APK hanya memuat info terbit yang ada saat APK dibuat.

## Membuat APK lewat GitHub Actions
1. Add file → Create new file: `.github/workflows/build-apk.yml`, tempel isi `build-apk.yml`.
2. Tab Actions → Build APK → Run workflow.
3. Setelah hijau, unduh artifact `KIRANA-KEBUN-RAMBAT-APK`, ekstrak, lalu pasang.

APK ini versi debug untuk uji coba. Kunci tanda tangannya berbeda di tiap build, jadi APK lama harus dihapus dulu (backup data sebelumnya).

## Membuat APK di komputer sendiri (Capacitor 7)
Butuh Node.js 20+, Android Studio, dan JDK 21.
```
npm install
npm run build
npx cap add android
npx cap sync
npx cap open android   # Build > Build APK(s)
```
Untuk notifikasi terjadwal pada Android 13+, izin diminta saat diaktifkan di Pengaturan.
WebView polos (tanpa Capacitor) perlu kode Android tambahan untuk pemilih berkas, dialog, unduhan, dan IndexedDB; karena itu Capacitor disarankan.

## Mengubah
- Kontak pengembang: `assets/js/config.js`
- Data tanaman: `assets/js/data-plants.js`
- Setelah mengubah berkas, naikkan `CACHE` di `service-worker.js` dan jalankan `npm run build`.

## Batasan yang perlu diketahui
- Gambar tanaman adalah ilustrasi SVG, bukan foto. Foto asli dapat diunggah pengguna.
- Asisten berkebun memakai panduan lokal berbasis kata kunci, bukan AI online. AI memerlukan API berbayar dan server perantara agar kunci tidak bocor.
- Notifikasi versi web hanya saat aplikasi terbuka.
- Sinkronisasi memerlukan server sendiri (`GET`/`PUT` JSON, HTTPS, CORS). Data digantikan utuh, tidak digabung.
- Data disimpan di perangkat. Lakukan Backup JSON secara berkala.
- Data agronomi adalah perkiraan umum; verifikasi dengan penyuluh pertanian sebelum budidaya usaha.
