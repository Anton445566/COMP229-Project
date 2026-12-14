const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { httpError } = require('../http/input');

const issuer = 'comp229-incident-tracker';
const audience = 'incident-tracker-api';

function issueToken(user, secret) {
  return jwt.sign({}, secret, {
    algorithm: 'HS256', subject: user.id, issuer, audience, expiresIn: '1h'
  });
}

function requireAuth(secret) {
  return async (req, _res, next) => {
    const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) throw httpError(401, 'A bearer token is required.');

    let claims;
    try {
      claims = jwt.verify(token, secret, { algorithms: ['HS256'], issuer, audience });
    } catch {
      throw httpError(401, 'The bearer token is invalid or expired.');
    }

    req.user = await User.findById(claims.sub);
    if (!req.user) throw httpError(401, 'This account is unavailable.');
    next();
  };
}

module.exports = { issueToken, requireAuth };
