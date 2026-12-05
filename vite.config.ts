import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';

/**
 * Only listed songs are shipped to visitors: songs removed by the rights audit
 * (published:false) and internal review notes never reach the browser bundle.
 */
function publicSongsOnly(): Plugin {
  return {
    name: 'bhaktiswaram-public-songs',
    enforce: 'pre',
    transform(code, id) {
      if (!/src[\\/]content[\\/]songs\.json\?raw$/.test(id)) return null;
      const m = /^export default (".*");?\s*$/s.exec(code);
      if (!m) return null;
      const doc = JSON.parse(JSON.parse(m[1]));
      doc.songs = doc.songs.filter((s: { published?: boolean }) => s.published !== false)
        .map(({ review: _r, ...s }: { review?: string }) => s);
      return { code: `export default ${JSON.stringify(JSON.stringify(doc))};`, map: null };
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [publicSongsOnly(), react(), tailwindcss()],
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
