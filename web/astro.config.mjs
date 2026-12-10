import 'dotenv/config';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve('../.env') });
dotenv.config();

const api = process.env.API_URL || 'http://localhost:3000';
const brandName = process.env.BRAND_NAME || 'KuroNeko';
const creatorName = process.env.CREATOR_NAME || 'Danzz';

const rewrites = {
  '/': '/landing/landing',
  '/docs': '/docs/docs',
  '/stats': '/stats/stats'
};

const devRoutes = () => ({
  name: 'dev-routes',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = (req.url || '').split('?');
      if (rewrites[path]) req.url = rewrites[path] + (query ? `?${query}` : '');
      next();
    });
  }
});

export default defineConfig({
  outDir: '../public',
  build: {
    format: 'file',
    inlineStylesheets: 'auto'
  },
  vite: {
    define: {
      'import.meta.env.BRAND_NAME': JSON.stringify(brandName),
      'import.meta.env.CREATOR_NAME': JSON.stringify(creatorName)
    },
    plugins: [tailwindcss(), devRoutes()],
    server: {
      proxy: {
        '/api': api,
        '/config': api,
        '/stats/data': api,
        '^/src/[^/]+\\.(jpg|jpeg|png|svg|ico|webp)$': api
      }
    }
  }
});
