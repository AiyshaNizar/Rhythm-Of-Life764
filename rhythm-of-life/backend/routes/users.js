const router = require('express').Router();
const User = require('../models/User');
const { protect, role } = require('../middleware/auth');

// Get all users (admin only)
router.get('/', protect, role('admin'), async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// Get current user profile
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

// Update profile
router.put('/me', protect, async (req, res) => {
  try {
    const { name, phone, profileImage } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, profileImage }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle user active status (admin)
router.patch('/:id/toggle', protect, role('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
