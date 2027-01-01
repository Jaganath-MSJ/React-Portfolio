import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { checkContent, pages } from './vite.plugins.ts';

export default defineConfig({
  plugins: [
    checkContent(),
    react(),
    svgr({ include: '**/*.svg?react' }), // SVG imports as React components
    pages(),
  ],
  resolve: {
    tsconfigPaths: true, // the "@" alias comes from tsconfig.json
  },
  build: {
    assetsDir: 'static', // apart from public/assets, so it can be cached for good (public/_headers)
  },
  server: {
    port: 3000,
    open: true,
  },
});
