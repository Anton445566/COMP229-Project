const { isObjectIdOrHexString } = require('mongoose');

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function readFields(body, allowed, required = []) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Send a JSON object.');
  }
  const fields = Object.keys(body);
  if (!fields.length || fields.some(field => !allowed.includes(field))) {
    throw httpError(400, `Send at least one supported field: ${allowed.join(', ')}.`);
  }
  if (required.some(field => !Object.hasOwn(body, field))) {
    throw httpError(400, `Required fields: ${required.join(', ')}.`);
  }
  if (fields.some(field => typeof body[field] !== 'string' || !body[field].trim())) {
    throw httpError(400, 'All submitted fields must be nonempty strings.');
  }
  return body;
}

function validateId(id) {
  if (!isObjectIdOrHexString(id)) throw httpError(400, 'Invalid resource ID.');
  return id;
}

module.exports = { httpError, readFields, validateId };
