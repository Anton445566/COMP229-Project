const { Schema, model } = require('mongoose');

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    unique: true
  },
  passwordHash: { type: String, required: true, select: false }
}, {
  timestamps: true,
  versionKey: false,
  toJSON: { transform: (_document, result) => { delete result.passwordHash; } }
});

module.exports = model('User', userSchema);
