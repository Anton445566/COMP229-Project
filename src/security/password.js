const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const deriveKey = promisify(scrypt);
const keyLength = 64;
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, keyLength, options);
  return `${salt}:${key.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, hash] = (storedHash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');
  const candidate = await deriveKey(password, salt, keyLength, options);
  return timingSafeEqual(candidate, Buffer.from(hash, 'hex')) && Boolean(storedHash);
}

module.exports = { hashPassword, verifyPassword };
