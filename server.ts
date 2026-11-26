import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const HIBP_PREFIX_REGEX = /^[0-9A-F]{5}$/;

export function isValidHashPrefix(prefix: string): boolean {
  return HIBP_PREFIX_REGEX.test(prefix.trim().toUpperCase());
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Baseline security headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  // Health check endpoint (does not log or store any user data)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      status: 'ok',
      service: 'SecurePass Privacy Breach Proxy',
      kAnonymity: true,
    });
  });

  // Privacy-preserving k-anonymity range proxy
  // Accepts ONLY a 5-character hexadecimal SHA-1 hash prefix.
  // Never receives raw passwords or complete hashes.
  app.get('/api/breach-range/:prefix', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    const rawPrefix = typeof req.params.prefix === 'string' ? req.params.prefix : '';
    const normalizedPrefix = rawPrefix.trim().toUpperCase();

    if (!isValidHashPrefix(normalizedPrefix)) {
      res.status(400).json({
        error: 'Invalid hash prefix. Exactly 5 hexadecimal characters (0-9, A-F) are required.',
        unavailable: false,
      });
      return;
    }

    const hibpUrl = `https://api.pwnedpasswords.com/range/${normalizedPrefix}`;

    try {
      const upstreamResponse = await fetch(hibpUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'SecurePass-Security-Analyzer/1.0',
          'Add-Padding': 'true',
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!upstreamResponse.ok) {
        res.status(503).json({
          error: `Breach lookup service returned status ${upstreamResponse.status}.`,
          unavailable: true,
        });
        return;
      }

      const rangeText = await upstreamResponse.text();
      res.status(200).json({
        prefix: normalizedPrefix,
        rangeText,
        padded: true,
      });
    } catch {
      res.status(503).json({
        error: 'Unable to reach the Have I Been Pwned range API right now. Please try again later.',
        unavailable: true,
      });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SecurePass server running on http://localhost:${PORT}`);
  });
}

// Start only when executed directly (allows importing createApp in tests)
const isEntryPoint =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.endsWith('server.ts');

if (isEntryPoint) {
  startServer().catch((err) => {
    console.error('Failed to start SecurePass server:', err);
    process.exit(1);
  });
}
