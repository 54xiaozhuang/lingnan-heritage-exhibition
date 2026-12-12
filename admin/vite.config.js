import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5174,
    proxy: {
      // 后端
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:3000', changeOrigin: true },
      // 展品图片仍由展示端提供（开发时先起展示端 preview）
      '/images': { target: 'http://127.0.0.1:4173', changeOrigin: true },
    },
  },
})
