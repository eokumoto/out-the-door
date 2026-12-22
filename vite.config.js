import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative paths, so the build runs from any folder or host
  build: { chunkSizeWarningLimit: 2000 },
});
