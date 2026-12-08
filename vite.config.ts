import { defineConfig } from 'vite';
export default defineConfig({ server: { port: 5193 }, preview: { port: 4183 }, build: { outDir: 'dist', target: 'es2019' } });
