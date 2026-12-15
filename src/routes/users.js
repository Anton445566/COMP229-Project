const { Router } = require('express');
const users = require('../controllers/users');
const { requireAuth } = require('../middleware/auth');

module.exports = secret => {
  const router = Router();
  router.post('/signup', users.signUp);
  router.post('/signin', users.signIn(secret));
  router.use(requireAuth(secret));
  router.get('/', users.list);
  router.get('/me', users.read);
  router.route('/:id')
    .all(users.ownAccount)
    .get(users.read)
    .patch(users.update)
    .delete(users.remove);
  return router;
};
