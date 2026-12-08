import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const API_ROUTE_MAP: Record<string, string> = {
  '/api/auth/session': '/api/auth/session.ts',
  '/api/complaints': '/api/complaints/index.ts',
  '/api/students/academics': '/api/students/academics.ts',
  '/api/faculty/academics': '/api/faculty/academics.ts',
  '/api/admin/overview': '/api/admin/overview.ts',
  '/api/notifications': '/api/notifications/index.ts',
  '/api/ai/assistant': '/api/ai/assistant.ts',
  '/api/ai-assistant': '/api/ai/assistant.ts',
  '/api/ai/summarize-notes': '/api/ai/summarize-notes.ts',
  '/api/summarize-notes': '/api/ai/summarize-notes.ts',
};

function campus360ApiDevPlugin(): Plugin {
  return {
    name: 'campus360-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '';
        const cleanPath = rawUrl.split('?')[0].replace(/\/+$/, '');
        const modulePath = API_ROUTE_MAP[cleanPath];
        if (!modulePath) {
          next();
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          let parsedBody: unknown = undefined;
          if (rawBody.trim()) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const mod = await server.ssrLoadModule(modulePath);
          const apiReq = {
            method: req.method,
            body: parsedBody,
            headers: req.headers,
          };
          const apiRes = {
            status(code: number) {
              res.statusCode = code;
              return {
                json(payload: unknown) {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(payload));
                },
              };
            },
          };

          await mod.default(apiReq, apiRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              mode: 'demo-required',
              error: err instanceof Error ? err.message : 'Local API middleware error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), campus360ApiDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['three', 'react', 'react-dom'],
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'three-vendor': ['three'],
          'charts-vendor': ['recharts'],
          'motion-vendor': ['framer-motion'],
          'supabase-vendor': ['@supabase/supabase-js'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    css: false,
  },
});
