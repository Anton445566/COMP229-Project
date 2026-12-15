const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { extname, join } = require('node:path');
const createUsersRouter = require('./routes/users');
const createIncidentsRouter = require('./routes/incidents');

module.exports = ({ jwtSecret, corsOrigin, frontendDirectory }) => {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
  });
  app.use('/api/users', createUsersRouter(jwtSecret));
  app.use('/api/incidents', createIncidentsRouter(jwtSecret));

  const notFound = (_req, res) => res.status(404).json({ error: 'Route not found.' });
  app.use('/api', notFound);
  if (frontendDirectory) {
    app.use('/assets', express.static(join(frontendDirectory, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use('/assets', notFound);
    app.use(express.static(frontendDirectory, { index: false }));
    app.get('/{*route}', (req, res, next) => {
      if (extname(req.path) || !req.accepts('html')) return next();
      res.set('Cache-Control', 'no-cache').sendFile(join(frontendDirectory, 'index.html'));
    });
  }
  app.use(notFound);

  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 11000) return res.status(409).json({ error: 'Email already registered.' });
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed.', fields: Object.keys(error.errors) });
    }
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error('Request failed:', error.name);
    res.status(500).json({ error: 'Internal server error.' });
  });
  return app;
};
