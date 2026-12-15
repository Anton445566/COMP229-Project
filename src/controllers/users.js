const User = require('../models/user');
const { hashPassword, verifyPassword } = require('../security/password');
const { issueToken } = require('../middleware/auth');
const { httpError, readFields, validateId } = require('../http/input');

const profileFields = ['name', 'email'];
const signUpFields = [...profileFields, 'password'];
const signInFields = ['email', 'password'];

function checkPasswordLength(password) {
  if (password.length < 8 || password.length > 128) {
    throw httpError(400, 'Use a password between 8 and 128 characters.');
  }
}

async function signUp(req, res) {
  const { name, email, password } = readFields(req.body, signUpFields, signUpFields);
  checkPasswordLength(password);
  const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
  res.status(201).location(`/api/users/${user.id}`).json({ user });
}

function signIn(secret) {
  return async (req, res) => {
    const { email, password } = readFields(req.body, signInFields, signInFields);
    if (password.length > 128) throw httpError(401, 'Email or password is incorrect.');
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!(await verifyPassword(password, user?.passwordHash))) {
      throw httpError(401, 'Email or password is incorrect.');
    }
    res.set('Cache-Control', 'no-store').json({
      user,
      token: issueToken(user, secret),
      tokenType: 'Bearer',
      expiresIn: 3600
    });
  };
}

function ownAccount(req, _res, next) {
  const id = validateId(req.params.id).toLowerCase();
  if (id !== req.user.id) throw httpError(403, 'You can only manage your own account.');
  next();
}

async function list(req, res) {
  const users = await User.find().select('_id name').collation({ locale: 'en', strength: 2 })
    .sort({ name: 1, _id: 1 }).lean();
  res.json({ users, currentUserId: req.user.id });
}

function read(req, res) {
  res.json({ user: req.user });
}

async function update(req, res) {
  const fields = readFields(req.body, profileFields);
  req.user.set(fields);
  await req.user.save();
  res.json({ user: req.user });
}

async function remove(req, res) {
  await req.user.deleteOne();
  res.sendStatus(204);
}

module.exports = { signUp, signIn, ownAccount, list, read, update, remove };
