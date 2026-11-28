
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  base: process.env.PLATFORM_ASSET_BASE || '/',

  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },

  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          if (
            /\/node_modules\/(react|react-dom|scheduler)\//.test(id)
          ) {
            return 'react-vendor';
          }

          if (id.includes('/node_modules/lucide-react/')) {
            return 'icons';
          }

          if (id.includes('/node_modules/@radix-ui/')) {
            return 'radix-vendor';
          }

          if (id.includes('/node_modules/recharts/')) {
            return 'charts';
          }

          if (id.includes('/node_modules/motion/')) {
            return 'motion-vendor';
          }
        },
      },
    },
  },

  server: {
    // Preserve the existing HMR behavior.
    hmr: process.env.DISABLE_HMR !== 'true',

    // Preserve the existing file-watching behavior.
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
}));
