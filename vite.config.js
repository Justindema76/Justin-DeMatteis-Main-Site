import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Dev only: serve the static demo stores (public/shopify-studio/art-store) with clean URLs,
// the way Vercel's cleanUrls does in production (/products/bam → products/bam.html).
const cleanDemoUrls = () => ({
  name: 'clean-demo-urls',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const [path, query] = (req.url || '').split('?');
      if (/^\/shopify-studio\/(art-store|rent-and-rally)(\/|$)/.test(path) && !/\.[a-z0-9]+$/i.test(path)) {
        const clean = path.replace(/\/$/, '');
        const pub = join(server.config.publicDir, clean);
        const file = existsSync(`${pub}.html`) ? `${clean}.html` : existsSync(join(pub, 'index.html')) ? `${clean}/index.html` : null;
        if (file) req.url = file + (query ? `?${query}` : '');
      }
      next();
    });
  },
});

export default defineConfig({
  plugins: [react(), cleanDemoUrls()],
  base: process.env.GITHUB_ACTIONS ? '/Justin-DeMatteis-Main-Site/' : '/',
  server: { port: 5173 },
});
