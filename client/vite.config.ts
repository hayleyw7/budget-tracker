import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  test: {
    environment: './vitest-environment-node20-jsdom.ts',
    setupFiles: './src/test/setup.ts',
  },
});
