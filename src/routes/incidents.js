const { Router } = require('express');
const incidents = require('../controllers/incidents');
const { requireAuth } = require('../middleware/auth');

module.exports = secret => {
  const router = Router();
  router.use(requireAuth(secret));
  router.route('/').get(incidents.list).post(incidents.create);
  router.route('/:id')
    .all(incidents.loadOwnedIncident)
    .get(incidents.read)
    .patch(incidents.update)
    .delete(incidents.remove);
  return router;
};
