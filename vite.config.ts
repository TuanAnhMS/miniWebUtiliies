import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function normalizeBase(b?: string): string {
  if (!b || b === './') return '/';
  return `/${b.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
}

export default defineConfig({
  plugins: [react()],
  base: normalizeBase(process.env.BASE_PATH),
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
  },
});
