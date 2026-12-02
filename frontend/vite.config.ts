import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      html2canvas: path.resolve(import.meta.dirname, 'src/empty-shim.ts'),
    },
  },
  server: {
    port: 5173,
    host: true
  }
})
