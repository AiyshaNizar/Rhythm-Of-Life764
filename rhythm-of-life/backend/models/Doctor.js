const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  qualification: String,
  experience: Number, // years
  licenseNumber: { type: String, required: true },
  hospital: String,
  bio: String,
  availableSlots: [
    {
      day: String,       // e.g. "Monday"
      startTime: String, // e.g. "09:00"
      endTime: String    // e.g. "17:00"
    }
  ],
  consultancyFee: { type: Number, default: 0 },
  creditScore: { type: Number, default: 100 }, // starts at 100
  totalConsultations: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
