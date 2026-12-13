import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// 后端地址：默认本机 3000，可用环境变量覆盖
const apiTarget = process.env.VITE_API_TARGET || 'http://127.0.0.1:3000'

const proxy = {
  '/api': { target: apiTarget, changeOrigin: true },
  '/uploads': { target: apiTarget, changeOrigin: true },
}

// Vite 配置：Vue3 + 路径别名 @ → src；dev 与 preview 都把接口转发到 Express
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    open: false,
    proxy,
  },
  preview: {
    port: 4173,
    proxy,
  },
})
