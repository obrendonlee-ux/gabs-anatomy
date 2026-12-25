import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1200 },
  plugins: [react(), tailwind(), VitePWA({
    registerType: 'autoUpdate', injectRegister: false,
    includeAssets: ['icone.svg', 'icone-180.png'],
    manifest: {
      name: "Gab's Anatomy", short_name: "Gab's Anatomy", lang: 'pt-BR',
      description: 'Laboratório 3D de anatomia e fisiologia para estudantes de enfermagem.',
      theme_color: '#070d1a', background_color: '#070d1a', display: 'standalone', start_url: './', scope: './',
      categories: ['education', 'medical'],
      icons: [{ src: 'icone-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icone-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icone-mascara-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], maximumFileSizeToCacheInBytes: 4e6,
      // Modelos 3D entram no cache quando são abertos, ou todos de uma vez pelo botão em Progresso.
      runtimeCaching: [{ urlPattern: /\/models\/.*\.glb$/, handler: 'CacheFirst', options: { cacheName: 'modelos-3d-v1', expiration: { maxEntries: 80 } } }],
    },
  })],
})
