import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, serve /api/steam with the same handler Vercel runs in production
const steamApi = (env) => ({
  name: 'steam-api',
  configureServer(server) {
    server.middlewares.use('/api/steam', async (req, res) => {
      for (const name of ['STEAM_API_KEY', 'STEAM_ID']) if (env[name]) process.env[name] = env[name];
      const { default: handler } = await server.ssrLoadModule('/api/steam.mjs');
      handler(req, res);
    });
  },
});

export default defineConfig(({ mode }) => {
  // '' loads every variable in .env, not only VITE_ ones (they stay on the dev server, never in the bundle)
  const env = loadEnv(mode, process.cwd(), '');
  return {
    build: {
      outDir: 'build',
    },
    plugins: [react(), steamApi(env)],
  };
});
