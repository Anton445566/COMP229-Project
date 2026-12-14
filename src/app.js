const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const createUsersRouter = require('./routes/users');
const createIncidentsRouter = require('./routes/incidents');

module.exports = ({ jwtSecret, corsOrigin }) => {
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
  app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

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
