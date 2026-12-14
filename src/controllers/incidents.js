const Incident = require('../models/incident');
const { httpError, readFields, validateId } = require('../http/input');

const incidentFields = ['title', 'description', 'severity', 'status'];

async function create(req, res) {
  const fields = readFields(req.body, incidentFields, ['title', 'description']);
  const incident = await Incident.create({ ...fields, owner: req.user.id });
  res.status(201).location(`/api/incidents/${incident.id}`).json({ incident });
}

async function list(req, res) {
  const incidents = await Incident.find({ owner: req.user.id }).sort({ createdAt: -1, _id: -1 });
  res.json({ incidents });
}

async function loadOwnedIncident(req, _res, next) {
  req.incident = await Incident.findOne({ _id: validateId(req.params.id), owner: req.user.id });
  if (!req.incident) throw httpError(404, 'Incident not found.');
  next();
}

function read(req, res) {
  res.json({ incident: req.incident });
}

async function update(req, res) {
  req.incident.set(readFields(req.body, incidentFields));
  await req.incident.save();
  res.json({ incident: req.incident });
}

async function remove(req, res) {
  await req.incident.deleteOne();
  res.sendStatus(204);
}

module.exports = { create, list, loadOwnedIncident, read, update, remove };
