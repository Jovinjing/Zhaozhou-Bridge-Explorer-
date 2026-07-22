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
      '/api/order': {
        target: 'http://localhost:7002',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/order/, '/order'),
      },
      '/api/goods': {
        target: 'http://localhost:7011',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/goods/, '/goods'),
      },
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Rolldown 代码分割：将 Three.js 相关库拆为独立 chunk
    rolldownOptions: {
      output: {
        codeSplitting: true,
        manualChunks(id) {
          if (id.includes('node_modules/three') ||
              id.includes('node_modules/@react-three')) {
            return 'three-vendor';
          }
        },
      },
    },
  },
})
