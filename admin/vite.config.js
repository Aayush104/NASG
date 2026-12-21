import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const target = process.env.NASG_API_TARGET || 'http://127.0.0.1:3000';
const proxy = {
  '/api': { target, changeOrigin: true },
  '/uploads': { target, changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { proxy },
});
