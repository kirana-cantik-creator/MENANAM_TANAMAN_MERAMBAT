# KIRANA KEBUN RAMBAT 1.0.0
Developer: **KIRANA CANTIK** · "Belajar Menanam, Merawat, dan Memanen Tanaman Merambat"

## Mencoba
- Cepat: buka `KIRANA-KEBUN-RAMBAT-mandiri.html` di Chrome (tanpa service worker; tetap offline).
- Mode PWA: `python3 -m http.server 8000` lalu buka `http://localhost:8000`.

## Terbit di GitHub Pages
1. Buat repository, unggah seluruh isi folder ini (`index.html` di akar).
2. Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. Buka alamatnya di Chrome Android sekali saat online, lalu "Tambahkan ke layar utama".

## Membuat APK (Capacitor 7)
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
