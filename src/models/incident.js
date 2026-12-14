const { Schema, model } = require('mongoose');

const incidentSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open',
    required: true
  },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, immutable: true }
}, { timestamps: true, versionKey: false });

incidentSchema.index({ owner: 1, createdAt: -1, _id: -1 });

module.exports = model('Incident', incidentSchema);
