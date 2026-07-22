import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // 将 API 请求代理到对应的后端微服务
    proxy: {
      '/api/user': {
        target: 'http://localhost:7005',
        changeOrigin: true,
      },
      '/api/cultural': {
        target: 'http://localhost:7004',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
