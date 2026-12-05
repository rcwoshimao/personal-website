import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, serve /api/steam from the same code the Cloudflare Pages Function runs in production
const steamApi = (env) => ({
  name: 'steam-api',
  configureServer(server) {
    server.middlewares.use('/api/steam', async (_req, res) => {
      const { steamResponse } = await server.ssrLoadModule('/functions/api/steam.js');
      const answer = await steamResponse(env);
      res.statusCode = answer.status;
      answer.headers.forEach((value, name) => res.setHeader(name, value));
      res.end(await answer.text());
    });
  },
});

// The archived old site lives prebuilt in public/v1. Its page routes (/v1, /v1/projects, ...)
// all load public/v1/index.html, like the /v1 rules in public/_redirects do in production.
const v1Fallback = () => {
  const rewrite = (req, _res, next) => {
    const path = req.url.split('?')[0];
    if (/^\/v1(\/|$)/.test(path) && !/\.[a-z0-9]+$/i.test(path)) req.url = '/v1/index.html';
    next();
  };
  return {
    name: 'v1-fallback',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  };
};

export default defineConfig(({ mode }) => {
  // '' loads every variable in .env, not only VITE_ ones (they stay on the dev server, never in the bundle)
  const env = loadEnv(mode, process.cwd(), '');
  return {
    build: {
      outDir: 'build',
      // notes-map.html is a separate page (the concept-map viewer), so OpenSeadragon stays out of the main bundle
      rollupOptions: {
        input: { main: 'index.html', notesMap: 'notes-map.html' },
      },
    },
    plugins: [react(), steamApi(env), v1Fallback()],
  };
});
