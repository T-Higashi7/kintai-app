import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'; 

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      //'@': fileURLToPath(new URL('./src', import.meta.url)),
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@meisai': path.resolve(__dirname, './src/components/meisai'),
      '@select': path.resolve(__dirname, './src/components/meisai/select')
    }
  },
  define: {
    // 本番ビルドにおけるハイドレーションの不一致についての詳細を有効にする
    //https://ja.vuejs.org/api/compile-time-flags#configuration-guides 参照
    //https://qiita.com/generokenken/items/dfea4ef9b3d21e8b6a12参照
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true'
  }
})
