import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: { manualChunks: { vendor: ['react', 'react-dom', 'react-router-dom', 'react-hot-toast'] } },
    },
  },
  // 3040 and 3041, so they can run next to the Bethel Academy site (3020) and its API (3021).
  // API_PROXY points the dev proxy at another port, as on Bethel Academy.
  server: {
    port: 3040,
    host: true,
    proxy: { '/api': { target: process.env.API_PROXY || 'http://localhost:3041', changeOrigin: true } },
  },
})
