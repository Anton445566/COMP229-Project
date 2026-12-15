const assert = require('node:assert/strict');
const { randomBytes, randomUUID } = require('node:crypto');
const { test } = require('node:test');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const User = require('../src/models/user');
const Incident = require('../src/models/incident');

test('users and incidents through the HTTP API and MongoDB', async t => {
  const dbName = `comp229_test_${randomUUID().replaceAll('-', '')}`;
  const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  t.after(async () => {
    try {
      await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  await Promise.all([User.init(), Incident.init()]);
  const app = createApp({ jwtSecret: randomBytes(32).toString('hex'), corsOrigin: 'http://localhost:5173' });
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const password = 'A temporary test password!';

  async function request(method, path, status, { body, token } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(base + path, {
      method, headers, body: body ? JSON.stringify(body) : undefined
    });
    const result = await response.text();
    assert.equal(response.status, status, `${method} ${path}: ${result}`);
    return result ? JSON.parse(result) : undefined;
  }

  let userId, token, otherToken, incidentId;

  await t.test('health, signup, stored hash and duplicate email', async () => {
    assert.deepEqual(await request('GET', '/health', 200), { status: 'ok' });
    const body = { name: 'Demo Owner', email: 'Owner@example.test', password };
    const { user } = await request('POST', '/users/signup', 201, { body });
    userId = user._id;
    assert.equal(user.email, 'owner@example.test');
    assert.equal(user.passwordHash, undefined);
    const stored = await User.findById(userId).select('+passwordHash');
    assert.match(stored.passwordHash, /^[a-f\d]{32}:[a-f\d]{128}$/);
    await request('POST', '/users/signup', 409, { body });
    await request('POST', '/users/signup', 400, { body: { ...body, password: 'short' } });
    await request('POST', '/users/signup', 201, { body: { ...body, email: 'other@example.test' } });
  });

  await t.test('signin and account permissions', async () => {
    const body = { email: 'OWNER@example.test', password };
    await request('POST', '/users/signin', 401, { body: { ...body, password: 'Wrong password' } });
    const session = await request('POST', '/users/signin', 200, { body });
    token = session.token;
    assert.equal(session.tokenType, 'Bearer');
    assert.equal(session.expiresIn, 3600);
    assert.equal(session.user.passwordHash, undefined);
    otherToken = (await request('POST', '/users/signin', 200, {
      body: { ...body, email: 'other@example.test' }
    })).token;
    await request('GET', '/users/me', 401);
    await request('GET', '/users/me', 401, { token: 'invalid' });
    await request('GET', '/users', 401);
    const { users } = await request('GET', '/users', 200, { token });
    assert.equal(users.length, 2);
    assert.deepEqual(users.find(user => user._id === userId), { _id: userId, name: 'Demo Owner' });
    assert.ok(users.every(user => Object.keys(user).sort().join(',') === '_id,name'));
    assert.equal((await request('GET', '/users/me', 200, { token })).user._id, userId);
    await request('GET', `/users/${userId}`, 200, { token });
    await request('GET', `/users/${userId}`, 403, { token: otherToken });
    await request('PATCH', `/users/${userId}`, 403, { token: otherToken, body: { name: 'Other' } });
    const updated = await request('PATCH', `/users/${userId}`, 200, { token, body: { name: 'Updated Owner' } });
    assert.equal(updated.user.name, 'Updated Owner');
  });

  await t.test('incident create, list, read, update, delete and owner isolation', async () => {
    const body = { title: 'Scanner offline', description: 'The intake scanner cannot connect.', severity: 'high' };
    await request('POST', '/incidents', 401, { body });
    await request('POST', '/incidents', 400, { token, body: { ...body, owner: userId } });
    const { incident } = await request('POST', '/incidents', 201, { token, body });
    incidentId = incident._id;
    assert.equal(incident.status, 'open');
    assert.equal(incident.owner, userId);
    const path = `/incidents/${incidentId}`;
    assert.equal((await request('GET', '/incidents', 200, { token })).incidents[0]._id, incidentId);
    assert.deepEqual(await request('GET', '/incidents', 200, { token: otherToken }), { incidents: [] });
    await request('GET', path, 200, { token });
    await request('GET', path, 404, { token: otherToken });
    await request('PATCH', path, 404, { token: otherToken, body: { status: 'resolved' } });
    await request('DELETE', path, 404, { token: otherToken });
    await request('GET', '/incidents/invalid', 400, { token });
    await request('PATCH', path, 400, { token, body: { severity: 'extreme' } });
    const updated = await request('PATCH', path, 200, { token, body: { status: 'resolved' } });
    assert.equal(updated.incident.status, 'resolved');
    assert.equal((await request('GET', path, 200, { token })).incident.status, 'resolved');
    await request('DELETE', path, 204, { token });
    await request('GET', path, 404, { token });
  });

  await t.test('account deletion invalidates previously issued tokens', async () => {
    await request('DELETE', `/users/${userId}`, 403, { token: otherToken });
    await request('DELETE', `/users/${userId}`, 204, { token });
    await request('GET', '/users/me', 401, { token });
    await request('POST', '/users/signin', 401, { body: { email: 'owner@example.test', password } });
  });
});
