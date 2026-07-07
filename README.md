# MarStore

MarStore adalah web app POS dan CRM retail dengan fitur kasir, pelanggan, piutang, PPOB, OCR catatan foto, dan pusat WhatsApp. Project ini sekarang sudah mendukung mode PWA sehingga web bisa di-install/download seperti aplikasi di perangkat yang kompatibel.

## Fitur utama

- Dashboard retail dan CRM pelanggan
- Piutang, pembayaran cicilan, dan dana pinjam
- PPOB dan pencatatan pengeluaran
- Upload avatar pelanggan
- WhatsApp Payment Assistant
- PWA installable dengan service worker dan manifest

## Menjalankan lokal

Prasyarat:
- Node.js

Langkah:
1. `npm install`
2. `npm run dev`
3. Buka `http://127.0.0.1:3000`

## Build production

1. `npm run build`
2. `npm run start`

## PWA

- Manifest ada di `public/manifest.webmanifest`
- Service worker ada di `public/sw.js`
- Tombol install/download akan muncul di navbar saat browser mendukung `beforeinstallprompt`

## Deploy

Project ini dideploy ke Vercel project `manyar-sus-projects/marstore`.
