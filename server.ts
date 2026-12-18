import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  isSameOriginRequest,
  processQuoteEmailNotification,
} from './server/quoteEmailNotifier.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/notify-quote', async (req, res) => {
    const origin = req.get('origin');
    const host = req.get('x-forwarded-host') || req.get('host');

    if (!isSameOriginRequest(origin, host)) {
      res.status(403).json({ sent: false, reason: 'forbidden_origin' });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await processQuoteEmailNotification(req.body, clientIp);
    res.status(result.statusCode).json({
      sent: result.sent,
      ...(result.reason ? { reason: result.reason } : {}),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
