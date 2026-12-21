import react from '@vitejs/plugin-react'
import { defineConfig, searchForWorkspaceRoot } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), '../backend/src/website/content-catalog.json'],
    },
    proxy: {
      '/api': { target: process.env.NASG_API_ORIGIN || 'http://localhost:3000', changeOrigin: true },
      '/uploads': { target: process.env.NASG_API_ORIGIN || 'http://localhost:3000', changeOrigin: true },
    },
  },
})
