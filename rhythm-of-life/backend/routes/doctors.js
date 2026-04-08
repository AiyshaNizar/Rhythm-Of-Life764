const router = require('express').Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { protect, role } = require('../middleware/auth');

// Admin: Add a doctor
router.post('/', protect, role('admin'), async (req, res) => {
  try {
    const { name, email, password, phone, specialization, qualification,
      experience, licenseNumber, hospital, bio, consultancyFee, availableSlots } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, role: 'doctor', phone });
    const doctor = await Doctor.create({
      user: user._id, specialization, qualification, experience,
      licenseNumber, hospital, bio, consultancyFee, availableSlots
    });
    res.status(201).json({ user, doctor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all doctors (public)
router.get('/', async (req, res) => {
  try {
    const doctors = await Doctor.find({ isAvailable: true }).populate('user', 'name email phone profileImage');
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single doctor
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone profileImage');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Update doctor details
router.put('/:id', protect, role('admin'), async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get doctor credit score leaderboard
router.get('/stats/leaderboard', protect, role('admin'), async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('user', 'name email')
      .sort({ creditScore: -1 })
      .select('user specialization creditScore totalConsultations rating');
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
