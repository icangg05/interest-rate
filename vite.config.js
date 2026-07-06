import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Aset statis di public/ yang ikut di-precache selain hasil build
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Kalkulator Pendapatan Bunga',
        short_name: 'Kalkulator Bunga',
        description:
          'Hitung estimasi pendapatan bunga (laba kotor, pajak, laba bersih, total akhir) secara instan.',
        lang: 'id',
        dir: 'ltr',
        theme_color: '#0f1729',
        background_color: '#0f1729',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        categories: ['finance', 'productivity', 'utilities'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Sertakan font woff2/woff yang di-bundle lokal ke dalam precache (offline penuh)
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
      },
      devOptions: {
        // Aktifkan service worker saat `npm run dev` untuk pengujian PWA
        enabled: true,
        type: 'module',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    host: true,
    port: 5173,
    // Polling agar HMR tetap bekerja saat src di-bind-mount ke dalam kontainer Docker
    watch: {
      usePolling: true,
    },
  },
})
