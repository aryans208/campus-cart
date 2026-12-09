import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// UI integration tests: the real React app in jsdom talking to the real Express API + MongoDB
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    globalSetup: ['./tests/globalSetup.js'],
    include: ['tests/**/*.test.jsx'],
    testTimeout: 30000,
    hookTimeout: 60000,
    fileParallelism: false,
    env: { VITE_API_URL: 'http://127.0.0.1:5055/api' },
  },
});
