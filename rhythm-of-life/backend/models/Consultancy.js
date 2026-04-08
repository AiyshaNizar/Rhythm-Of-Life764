const mongoose = require('mongoose');

const consultancySchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, min: 1, max: 5 },
  feedback: String,
  // Credit scoring factors
  wasOnTime: { type: Boolean, default: true },
  prescriptionProvided: { type: Boolean, default: false },
  followUpScheduled: { type: Boolean, default: false },
  patientSatisfied: { type: Boolean, default: true },
  creditAwarded: { type: Number, default: 0 }
}, { timestamps: true });

// Auto-calculate credit score on save
consultancySchema.pre('save', function (next) {
  let credit = 10; // base credit per consultation
  if (this.wasOnTime) credit += 5;
  if (this.prescriptionProvided) credit += 5;
  if (this.followUpScheduled) credit += 3;
  if (this.rating >= 4) credit += 7;
  else if (this.rating === 3) credit += 3;
  else if (this.rating < 3) credit -= 5;
  this.creditAwarded = credit;
  next();
});

module.exports = mongoose.model('Consultancy', consultancySchema);
