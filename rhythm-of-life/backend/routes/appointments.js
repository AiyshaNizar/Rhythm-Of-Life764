const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, role } = require('../middleware/auth');

// Patient: Book appointment
router.post('/', protect, role('patient'), async (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;
    const appointment = await Appointment.create({
      patient: req.user._id, doctor: doctorId, date, timeSlot, reason
    });
    // Notify via socket
    req.io.emit('new_appointment', { appointment, patientName: req.user.name });
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get appointments (role-based)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patient = req.user._id;
    else if (req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ user: req.user._id });
      if (doc) query.doctor = doc._id;
    }
    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Doctor/Admin: Update appointment status
router.patch('/:id/status', protect, role('doctor', 'admin'), async (req, res) => {
  try {
    const { status, notes, prescription, meetingLink } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, notes, prescription, meetingLink },
      { new: true }
    );
    req.io.to(appointment.patient.toString()).emit('appointment_updated', appointment);
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel appointment
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id, { status: 'cancelled' }, { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
