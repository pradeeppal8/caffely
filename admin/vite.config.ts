import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 5180 so it doesn't clash with other Vite apps on the default 5173.
  server: { port: 5180, host: true },
  preview: { port: 5180, host: true },
});
