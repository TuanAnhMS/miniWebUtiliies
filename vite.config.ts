import { defineConfig } from 'vite';

function normalizeBase(b?: string): string {
  if (!b || b === './') return '/';
  return `/${b.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
}

export default defineConfig({
  base: normalizeBase(process.env.BASE_PATH),
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
  },
});
