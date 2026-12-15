import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const workspace = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  const { PORT = '3000', HOST = '127.0.0.1' } = loadEnv(mode, workspace, ['PORT', 'HOST']);
  const apiHost = HOST === '0.0.0.0' ? '127.0.0.1' : HOST;

  return {
    root,
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: { '/api': `http://${apiHost}:${PORT}` }
    }
  };
});
