import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import ionic from 'vite-plugin-ionic';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue(), ionic()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 8100, host: true },
});
