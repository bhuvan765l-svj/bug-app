import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Banking API routes — intentionally includes realistic HTTP failures for QA testing
  app.get('/api/v1/health', (_req, res) => {
    res.json({ ok: true, service: 'meridian-core-api' });
  });

  // Bug: Deprecated endpoint returning 404 Not Found
  app.get('/api/v1/credit-score', (_req, res) => {
    res.status(404).json({
      error: 'NOT_FOUND',
      message: 'Credit bureau integration v1 endpoint was retired on 2026-10-01.',
    });
  });

  // Bug: Upstream FX gateway 503 failure
  app.get('/api/v1/fx-rates', (_req, res) => {
    res.status(503).json({
      error: 'SERVICE_UNAVAILABLE',
      message: 'Upstream Reuters FX liquidity feed timed out after 3000ms.',
    });
  });

  // Bug: 500 Internal Server Error leaking raw SQL constraint details
  app.post('/api/v1/wire-transfer', (req, res) => {
    res.status(500).json({
      error: 'INTERNAL_SERVER_ERROR',
      detail:
        'SQLITE_CONSTRAINT: UNIQUE constraint failed: swift_wires.idempotency_key at WireRepository.insert (/srv/app/repositories/wireRepo.js:142:11)',
      payloadReceived: req.body,
    });
  });

  // Bug: 403 Forbidden on statement archive download
  app.get('/api/v1/statements/:id/pdf', (req, res) => {
    res.status(403).json({
      error: 'FORBIDDEN',
      message: `Access denied for statement ${req.params.id}: missing X-Vault-Token header.`,
    });
  });

  // Bug: Missing partner/merchant image assets returning real 404s instead of SPA HTML
  app.get('/assets/fdic-verify-seal.png', (_req, res) => {
    res.status(404).send('Asset not found');
  });

  app.get('/assets/merchants/apex-telecom.svg', (_req, res) => {
    res.status(404).send('Merchant icon not found');
  });

  // Catch-all for unknown /api/* paths so they return 404 JSON rather than SPA index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Bank server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
