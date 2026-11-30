import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.ipynb': 'application/json',
};

/**
 * Serves the root `assets/` directory at `/assets/*` during dev and copies it
 * into `dist/assets/` on build so original portfolio files stay in one place.
 */
function portfolioAssetsPlugin(): Plugin {
  const rootDir = __dirname;
  const assetsDir = path.resolve(rootDir, 'assets');
  const distAssetsDir = path.resolve(rootDir, 'dist', 'assets');

  return {
    name: 'portfolio-assets-plugin',
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = (req.url ?? '/').split('?')[0];
        const safeRelative = path.normalize(cleanUrl).replace(/^(\.\.(\/|\\|$))+/, '');
        const filePath = path.join(assetsDir, safeRelative);

        if (!filePath.startsWith(assetsDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          next();
          return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      if (!fs.existsSync(assetsDir)) return;
      fs.mkdirSync(distAssetsDir, { recursive: true });
      fs.cpSync(assetsDir, distAssetsDir, { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioAssetsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'zustand'],
          'vendor-three-core': ['three'],
          'vendor-r3f': ['@react-three/fiber', '@react-three/drei'],
          'vendor-motion': ['gsap'],
        },
      },
    },
  },
});
