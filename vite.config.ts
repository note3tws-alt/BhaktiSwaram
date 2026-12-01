import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
    target: 'es2020',
    rollupOptions: isSsrBuild ? {} : {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react-router')) return 'router';
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          if (id.includes('/src/content/')) return 'catalog-data';
          return undefined;
        },
      },
    },
  },
}));
