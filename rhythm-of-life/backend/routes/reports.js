const router = require('express').Router();
const Report = require('../models/Report');
const { protect, role } = require('../middleware/auth');

// Create report
router.post('/', protect, async (req, res) => {
  try {
    const report = await Report.create({ ...req.body, patient: req.user._id });
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my reports
router.get('/mine', protect, async (req, res) => {
  try {
    const reports = await Report.find({ patient: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient reports (doctor/admin)
router.get('/patient/:patientId', protect, role('doctor', 'admin'), async (req, res) => {
  try {
    const reports = await Report.find({ patient: req.params.patientId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Compare two reports
router.post('/compare', protect, async (req, res) => {
  try {
    const { reportId1, reportId2 } = req.body;
    const [r1, r2] = await Promise.all([
      Report.findById(reportId1),
      Report.findById(reportId2)
    ]);
    if (!r1 || !r2) return res.status(404).json({ message: 'Report not found' });
    const comparison = {
      report1: r1,
      report2: r2,
      diff: {
        bloodPressure: { before: r1.metrics?.bloodPressure, after: r2.metrics?.bloodPressure },
        heartRate: { before: r1.metrics?.heartRate, after: r2.metrics?.heartRate },
        bloodSugar: { before: r1.metrics?.bloodSugar, after: r2.metrics?.bloodSugar },
        weight: { before: r1.metrics?.weight, after: r2.metrics?.weight },
        temperature: { before: r1.metrics?.temperature, after: r2.metrics?.temperature }
      }
    };
    res.json(comparison);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
