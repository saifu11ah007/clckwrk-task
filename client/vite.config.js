import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server forwards /api to Express, so the session cookie works on one origin.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
