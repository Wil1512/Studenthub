import { defineConfig } from 'vitest/config';
import react from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // Redirige vers le backend NestJS
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
