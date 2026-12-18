import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { config } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: config.bodyLimit }));

  app.use('/api', apiRoutes);
  app.use('/api', notFoundHandler);

  // In production the same server also serves the built React app.
  // In development Vite serves the client and proxies /api to this server.
  if (fs.existsSync(config.clientDist)) {
    app.use(express.static(config.clientDist));
    app.get('*', (req, res) => res.sendFile(path.join(config.clientDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
