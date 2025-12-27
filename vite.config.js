import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    include: ['pdfjs-dist'], 
    esbuildOptions: {
      target: 'esnext' // allow top-level await if needed
    }
  },
  build: {
    target: 'esnext'
  }
})
