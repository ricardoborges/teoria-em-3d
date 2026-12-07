import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        modulo1: resolve(import.meta.dirname, 'modulo-1.html'),
        modulo2: resolve(import.meta.dirname, 'modulo-2.html'),
        modulo3: resolve(import.meta.dirname, 'modulo-3.html'),
        historia: resolve(import.meta.dirname, 'historia.html'),
        jogo: resolve(import.meta.dirname, 'jogo-intervalos.html'),
      },
    },
  },
});
