const mongoose = require('mongoose');

const sosSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    lat: Number,
    lng: Number,
    address: String
  },
  message: String,
  status: { type: String, enum: ['active', 'acknowledged', 'resolved'], default: 'active' },
  respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('SOS', sosSchema);
