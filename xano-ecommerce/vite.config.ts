import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/auth': {
        target: 'https://x8ki-letl-twmt.n7.xano.io/api:8P9P9l8s',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api\/auth/, '')
      },
      '/api/store': {
        target: 'https://x8ki-letl-twmt.n7.xano.io/api:KFm0Cm0r',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api\/store/, '')
      }
    }
  }
})
