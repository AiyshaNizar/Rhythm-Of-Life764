const router = require('express').Router();
const Consultancy = require('../models/Consultancy');
const Doctor = require('../models/Doctor');
const { protect, role } = require('../middleware/auth');

// Patient: Submit consultancy review after appointment
router.post('/', protect, role('patient'), async (req, res) => {
  try {
    const { appointmentId, doctorId, rating, feedback, wasOnTime, prescriptionProvided, followUpScheduled } = req.body;
    const consultancy = await Consultancy.create({
      appointment: appointmentId,
      doctor: doctorId,
      patient: req.user._id,
      rating, feedback, wasOnTime, prescriptionProvided, followUpScheduled,
      patientSatisfied: rating >= 3
    });

    // Update doctor's credit score and stats
    await Doctor.findByIdAndUpdate(doctorId, {
      $inc: { creditScore: consultancy.creditAwarded, totalConsultations: 1 }
    });

    res.status(201).json(consultancy);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get consultancy history for a doctor
router.get('/doctor/:doctorId', protect, async (req, res) => {
  try {
    const records = await Consultancy.find({ doctor: req.params.doctorId })
      .populate('patient', 'name')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Get all consultancy records
router.get('/', protect, role('admin'), async (req, res) => {
  try {
    const records = await Consultancy.find()
      .populate('patient', 'name email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
