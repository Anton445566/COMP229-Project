const mongoose = require('mongoose');
const { access } = require('node:fs/promises');
const { join, resolve } = require('node:path');
const createApp = require('./app');
const User = require('./models/user');
const Incident = require('./models/incident');

async function start() {
  const {
    MONGODB_URI, JWT_SECRET, CORS_ORIGIN = 'http://localhost:5173',
    PORT = '3000', HOST = '127.0.0.1'
  } = process.env;

  if (!MONGODB_URI || !JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32) {
    throw new Error('Set MONGODB_URI and a JWT_SECRET of at least 32 bytes in .env.');
  }
  if (!/^\d+$/.test(PORT) || Number(PORT) < 1 || Number(PORT) > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  const frontendDirectory = process.argv.includes('--serve-frontend')
    ? resolve(__dirname, '../frontend/dist')
    : undefined;
  if (frontendDirectory) {
    try {
      await access(join(frontendDirectory, 'index.html'));
    } catch {
      throw new Error('The frontend build is missing. Run npm run build:web first.');
    }
  }
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: frontendDirectory ? 15000 : 5000 });
    await Promise.all([User.init(), Incident.init()]);
  } catch (error) {
    throw new Error(`MongoDB startup failed (${error.name}). Check the database connection and permissions.`);
  }

  const app = createApp({ jwtSecret: JWT_SECRET, corsOrigin: CORS_ORIGIN, frontendDirectory });
  const server = app.listen(Number(PORT), HOST, () => console.log(`API listening at http://${HOST}:${PORT}`));
  server.on('error', async error => {
    console.error('Unable to start the HTTP server:', error.code ?? error.name);
    await mongoose.disconnect();
    process.exitCode = 1;
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => { await mongoose.disconnect(); }));
  }
}

start().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
