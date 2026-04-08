const router = require('express').Router();
const SOS = require('../models/SOS');
const { protect, role } = require('../middleware/auth');

// Patient: Trigger SOS
router.post('/', protect, role('patient'), async (req, res) => {
  try {
    const { location, message } = req.body;
    const sos = await SOS.create({ patient: req.user._id, location, message });
    // Real-time broadcast to all connected clients (doctors/admins)
    req.io.emit('sos_received', {
      sosId: sos._id,
      patient: { id: req.user._id, name: req.user.name, phone: req.user.phone },
      location,
      message,
      time: new Date()
    });
    res.status(201).json(sos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all active SOS alerts (admin/doctor)
router.get('/', protect, role('admin', 'doctor'), async (req, res) => {
  try {
    const alerts = await SOS.find({ status: 'active' })
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Acknowledge / Resolve SOS
router.patch('/:id', protect, role('admin', 'doctor'), async (req, res) => {
  try {
    const { status } = req.body;
    const sos = await SOS.findByIdAndUpdate(
      req.params.id,
      { status, respondedBy: req.user._id, resolvedAt: status === 'resolved' ? new Date() : undefined },
      { new: true }
    );
    req.io.emit('sos_updated', sos);
    res.json(sos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
