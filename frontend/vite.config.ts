import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Indispensable pour l'accès mobile / tunnel
    port: 5173,
    allowedHosts: [
      'inclusion-joseph-antique-remarkable.trycloudflare.com', // Sans https://
      '.trycloudflare.com'
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // Redirige vers NestJS
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
