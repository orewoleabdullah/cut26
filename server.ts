import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generatePosterCopyServer } from './server/geminiService.ts';
import type { CutInput } from './src/types/cut.ts';
import { validateCutInput } from './src/utils/posterLogic.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  // Handle malformed JSON bodies cleanly without leaking parser stack traces
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload exceeds size limit.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-cut', async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const validation = validateCutInput(req.body as Partial<CutInput>);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please complete all five prompts before generating.',
        fieldErrors: validation.errors,
      });
      return;
    }

    try {
      const copy = await generatePosterCopyServer(validation.sanitized);
      res.json({ copy });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
      if (message === 'MISSING_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in your environment variables and redeploy.',
        });
        return;
      }
      const status = (err as { status?: number })?.status;
      console.error('Gemini generation error:', status ? `[${status}] ` : '', message);
      if (status === 400 || status === 401 || status === 403) {
        res.status(502).json({
          error: 'Gemini API key was rejected. Check GEMINI_API_KEY in your environment variables and redeploy.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'API rate limit or quota reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(502).json({
        error: 'Editorial engine could not typeset this cut. Please try again.',
      });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        let html = fs.readFileSync(indexFile, 'utf8');
        if (html.includes('content="/og-image.png"')) {
          const envOrigin = process.env.SITE_URL || process.env.APP_URL;
          let origin: string | null = null;
          if (envOrigin && envOrigin !== 'MY_APP_URL') {
            try {
              const parsed = new URL(envOrigin);
              if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                origin = parsed.origin;
              }
            } catch {
              origin = null;
            }
          }
          if (!origin) {
            const rawProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() || req.protocol;
            const rawHost = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim() || req.get('host') || '';
            if ((rawProto === 'https' || rawProto === 'http') && /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
              origin = `${rawProto}://${rawHost}`;
            }
          }
          if (origin) {
            const ogImageUrl = `${origin}/og-image.png`;
            html = html
              .replaceAll('content="/og-image.png"', `content="${ogImageUrl}"`)
              .replace('</head>', `    <meta property="og:url" content="${origin}/" />\n    <link rel="canonical" href="${origin}/" />\n  </head>`);
          }
        }
        res.type('html').send(html);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CUT // 26 server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
