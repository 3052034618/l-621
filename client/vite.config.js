// Vite 配置文件
// 提供 React 项目的构建和开发服务器配置

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 配置对象
export default defineConfig({
  // 使用 React 插件，支持 JSX 和 React 特性
  plugins: [react()],
  // 开发服务器配置
  server: {
    // 端口号
    port: 5173,
    // 自动打开浏览器
    open: true,
    // 代理配置，用于跨域请求
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  // 构建配置
  build: {
    // 输出目录
    outDir: 'dist',
    // 资源目录
    assetsDir: 'assets',
    // 构建时生成 source map
    sourcemap: false
  }
});
