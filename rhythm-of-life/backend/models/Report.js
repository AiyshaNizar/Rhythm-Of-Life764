const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  title: { type: String, required: true },
  type: { type: String, enum: ['lab', 'prescription', 'diagnosis', 'general'], default: 'general' },
  content: { type: String, required: true },
  metrics: {
    bloodPressure: String,
    heartRate: String,
    bloodSugar: String,
    weight: String,
    temperature: String
  },
  fileUrl: String,
  isShared: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
