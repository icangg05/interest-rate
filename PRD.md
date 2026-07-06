# Product Requirement Document (PRD)
## Kalkulator Pendapatan Bunga Reactive (Multi-Environment Deployment)

---

## 1. Ringkasan Eksekutif (Overview)
Aplikasi ini adalah kalkulator finansial berbasis web satu halaman (*single-page application*) yang berfungsi untuk menghitung estimasi pendapatan bunga secara instan (*reactive*). Aplikasi ini dirancang untuk mempermudah pengguna melihat proyeksi keuntungan kotor, potongan pajak, keuntungan bersih, hingga akumulasi total akhir dana investasi mereka berdasarkan variasi tenor yang fleksibel.

Dokumen ini mencakup spesifikasi fungsionalitas aplikasi, aturan bisnis, desain antarmuka, serta spesifikasi kontainerisasi menggunakan Docker untuk memisahkan lingkungan pengembangan (**Development dengan Hot Reload**) dan lingkungan siap pakai (**Production dengan Nginx**).

---

## 2. Alur Kerja & Spesifikasi Fitur (Features & Logic)

### 2.1 Komponen Input Data
Sistem wajib menyediakan field input sebagai berikut:
* **Modal Utama (Dana Pokok):** Input numerik positif tempat pengguna memasukkan nominal uang yang diinvestasikan.
* **Suku Bunga (% p.a):** Input numerik untuk persentase bunga per tahun (p.a = *per annum*). Mengizinkan angka desimal (contoh: 5.5%).
* **Tenor (Jangka Waktu):** Komponen pilihan (dropdown/radio) dengan opsi:
    * 14 Hari
    * 1 Bulan
    * 3 Bulan
    * 6 Bulan
    * 12 Bulan
* **Checkbox Pajak 20%:** Komponen ceklis manual yang juga memiliki fungsi otomatisasi berbasis saldo.

### 2.2 Aturan Bisnis & Otomatisasi Pajak
* **Sistem Pemicu Otomatis (Auto-trigger):** Jika nominal pada field *Modal Utama* bernilai **$\ge$ Rp7.500.000**, maka sistem secara otomatis akan mencentang (*check*) Checkbox Pajak 20%.
* **Override Manual:** Jika nilai modal di bawah Rp7.500.000, status *checkbox* akan *uncheck* secara default, namun pengguna tetap diberikan hak penuh untuk mencentang atau menghilangkan centang secara manual.

### 2.3 Sifat Sistem: *Reactive State*
* Aplikasi tidak menggunakan tombol "Hitung" atau "Submit".
* Setiap kali ada perubahan pulsa ketikan (*on change*) pada field **Modal, Bunga, Pilihan Tenor, maupun Status Checkbox Pajak**, komponen output wajib melakukan kalkulasi ulang secara instan di latar belakang (*reactive update*).

---

## 3. Logika Perhitungan Finansial (Kalkulasi)

Sistem menggunakan rumus matematika keuangan pro-rata sebagai berikut:

### 3.1 Laba Kotor (Sebelum Pajak)
* **Untuk Tenor Berbasis Hari (14 Hari):**
    $$Laba\ Kotor = Modal \times \left(\frac{Bunga}{100}\right) \times \left(\frac{14}{365}\right)$$
* **Untuk Tenor Berbasis Bulan (1, 3, 6, 12 Bulan):**
    $$Laba\ Kotor = Modal \times \left(\frac{Bunga}{100}\right) \times \left(\frac{Jumlah\ Bulan}{12}\right)$$

### 3.2 Potongan Pajak
* Jika Checkbox Pajak **Aktif**:
    $$Pajak = Laba\ Kotor \times 20\%$$
* Jika Checkbox Pajak **Nonaktif**:
    $$Pajak = 0$$

### 3.3 Laba Bersih & Total Akhir
* **Laba Bersih:**
    $$Laba\ Bersih = Laba\ Kotor - Pajak$$
* **Total Akhir (Modal + Laba Bersih):**
    $$Total\ Akhir = Modal + Laba\ Bersih$$

---

## 4. Spesifikasi Teknis & Non-Fungsional (Tech Stack)

### 4.1 Spesifikasi Teknologi Utama
* **UI Library:** ReactJS (Versi v19.2)
* **CSS Framework:** Tailwind CSS
* **Build Tool:** Vite (disarankan untuk performa hot-reload yang optimal bersama React 19.2)

### 4.2 Aturan Desain & Antarmuka
* **Tipografi:** Dilarang keras menggunakan font bawaan sistem (*sans-serif standar*). Wajib dikonfigurasi menggunakan font modern digital seperti **Inter** atau **Plus Jakarta Sans**.
* **Skema Warna:** Dibatasi hanya menggunakan 2-3 warna utama demi menjaga kebersihan estetika:
    * *Primary Color:* Emerald/Green (Merepresentasikan uang dan finansial).
    * *Secondary Color:* Slate/Zinc (Untuk latar belakang netral, border, dan teks sekunder).
    * *Accent/Alert Color:* Amber (Khusus penanda deteksi pajak otomatis).

---

## 5. Spesifikasi Infrastruktur & Kontainerisasi (Docker)

Untuk memastikan konsistensi lingkungan dari lokal hingga server *cloud*, aplikasi wajib dikontainerisasi menggunakan Docker dengan arsitektur multi-environment.

### 5.1 Lingkungan Pengembangan (Development / Local)
* **Tujuan:** Mempermudah pengembang melakukan modifikasi kode secara instan tanpa perlu membangun ulang (*rebuild*) *image*.
* **Mekanisme:** Menggunakan *bind mounting* pada direktori src dan memanfaatkan server bawaan Vite dengan fitur **Hot Module Replacement (HMR)** atau **Hot Reload**.
* **Berkas Konfigurasi:** `docker-compose.dev.yml` dan `Dockerfile.dev`.

### 5.2 Lingkungan Produksi (Production)
* **Tujuan:** Menyajikan performa aplikasi yang ringan, aman, dan siap menangani beban *traffic* tinggi.
* **Mekanisme:** Menggunakan pendekatan **Multi-stage Build**. Tahap pertama melakukan kompilasi/build kode React menjadi berkas statis (*production bundle* html, css, js). Tahap kedua menyalin berkas statis tersebut ke dalam web server **Nginx** yang ringan dan aman.
* **Berkas Konfigurasi:** `docker-compose.yml` dan `Dockerfile`.

---

## 6. Berkas Konfigurasi Docker (Implementation Blueprint)

### 6.1 Berkas Dockerfile & Compose untuk DEVELOPMENT

#### `Dockerfile.dev`
```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5173

# Jalankan vite dev server dengan flag host agar dapat diakses dari luar kontainer
CMD ["npm", "run", "dev", "--", "--host"]