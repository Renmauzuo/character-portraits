import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  // Set base to your repo name for GitHub Pages (e.g. '/character-portraits/')
  // Use '/' for custom domains or local dev
  base: process.env.BASE_URL ?? '/',
  build: {
    outDir: 'dist',
  },
});
