import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  envDir: '..',
  server: {
    host: '0.0.0.0', 
    port: 5173,
    allowedHosts: [
      'inclusion-joseph-antique-remarkable.trycloudflare.com', 
      '.trycloudflare.com'
    ],
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET ?? 'http://localhost:3000', // Redirige vers NestJS
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
