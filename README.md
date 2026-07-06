# Kalkulator Pendapatan Bunga

Kalkulator finansial reactive berbasis web untuk menghitung estimasi pendapatan bunga instan — laba kotor, potongan pajak, laba bersih, hingga total akhir dana investasi — berdasarkan tenor yang fleksibel. Dibangun mengikuti spesifikasi pada [PRD.md](PRD.md).

## Fitur

- **Reactive tanpa tombol hitung** — setiap perubahan pada Modal, Suku Bunga, Tenor, atau Checkbox Pajak langsung memperbarui hasil.
- **Auto-trigger pajak** — checkbox Pajak 20% otomatis tercentang dan terkunci saat Modal Utama ≥ Rp7.500.000. Di bawah ambang tersebut, pengguna bebas mencentang/menghilangkan centang secara manual.
- **Kalkulasi pro-rata**:
  - Tenor 14 Hari → basis 365 hari.
  - Tenor 1/3/6/12 Bulan → basis 12 bulan.
- **Suku Bunga via Select** — nilai tetap: 4,25% / 5,25% / 5,75% / 6,00% / 6,50% / 6,75% / 7,00% / 7,50% / 8,00%.
- **Progressive Web App (PWA)** — dapat dipasang ke home screen/desktop dan tetap berfungsi penuh secara offline (aset, font, dan halaman ter-precache oleh service worker).
- **UI/UX** — komponen [shadcn/ui](https://ui.shadcn.com) di atas Radix UI, tema semi-dark (slate kebiruan) dengan aksen emerald/teal serta amber khusus penanda pajak otomatis, dilengkapi animasi halus (fade-up, float, count-up angka, shimmer).

## Tech Stack

| Layer | Teknologi |
|---|---|
| UI Library | React 19.2 |
| Build Tool | Vite 7 |
| CSS | Tailwind CSS v4 |
| Komponen | shadcn/ui (Radix UI, class-variance-authority) |
| Ikon | lucide-react |
| Font | Plus Jakarta Sans (`@fontsource`, di-bundle lokal — bukan CDN) |
| PWA | vite-plugin-pwa (Workbox) |
| Kontainerisasi | Docker (multi-environment: dev & production) |
| Web Server (prod) | Nginx |

## Menjalankan Secara Lokal

Membutuhkan Node.js 22+.

```bash
npm install
npm run dev       # dev server di http://localhost:5173 (HMR aktif)
```

Build produksi:

```bash
npm run build     # menghasilkan folder dist/
npm run preview   # pratinjau hasil build di http://localhost:4173
```

## Menjalankan dengan Docker

### Development (Hot Reload)

Menggunakan bind mount pada `src/` sehingga perubahan kode langsung ter-reload tanpa rebuild image.

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

Akses di **http://localhost:5173**.

> Setiap kali ada penambahan/perubahan dependency di `package.json`, kontainer dev perlu di-*rebuild* ulang dengan flag `--build` di atas — bind mount hanya mencakup `src/`, `index.html`, dan `vite.config.js`, bukan `node_modules`.

### Production (Multi-stage Build + Nginx)

Stage 1 melakukan build React menjadi berkas statis, stage 2 menyajikannya lewat Nginx.

```bash
docker compose up -d --build
```

Akses di **http://localhost:8080**.

## Struktur Proyek

```
├── src/
│   ├── App.jsx              # Logika & UI kalkulator
│   ├── main.jsx             # Entry point + import font lokal
│   ├── index.css            # Tema (CSS variables) & animasi kustom
│   ├── lib/utils.js         # Helper cn() untuk className
│   └── components/ui/       # Komponen shadcn/ui (card, input, select, dll.)
├── public/                  # Ikon PWA & favicon
├── nginx.conf                # Konfigurasi Nginx untuk produksi
├── Dockerfile / Dockerfile.dev
├── docker-compose.yml / docker-compose.dev.yml
├── vite.config.js           # Konfigurasi Vite + plugin PWA
└── PRD.md                   # Dokumen kebutuhan produk
```

## Logika Perhitungan

```
Laba Kotor  = Modal × (Bunga / 100) × (fraksi tenor)
Pajak       = Laba Kotor × 20%   (jika checkbox aktif, selain itu 0)
Laba Bersih = Laba Kotor − Pajak
Total Akhir = Modal + Laba Bersih
```

Fraksi tenor: `14/365` untuk 14 Hari; `n/12` untuk tenor n bulan (1, 3, 6, 12).

## Catatan Deployment

- Prompt instalasi PWA hanya muncul pada konteks aman (**HTTPS** atau `localhost`) — pastikan domain produksi menggunakan HTTPS.
- Header `Cache-Control` untuk `sw.js`, `registerSW.js`, `manifest.webmanifest`, dan `index.html` diset `no-cache` di [nginx.conf](nginx.conf) agar pembaruan aplikasi tidak tertahan oleh cache browser, sementara aset ber-hash di `/assets/` di-cache agresif (`immutable`).
