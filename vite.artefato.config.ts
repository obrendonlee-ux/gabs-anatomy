import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
// Versão em poucos arquivos com nomes fixos, para hospedagem em quadro isolado (sem PWA).
export default defineConfig({ base: './', plugins: [react(), tailwind()], build: { outDir: '/home/claude/pub', emptyOutDir: true, assetsInlineLimit: 40000, chunkSizeWarningLimit: 3000, rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } } } })
