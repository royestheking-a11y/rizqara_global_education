const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Get all applications (Admin)
router.get('/', requireAdmin, async (req, res) => {
  try {
    const apps = await Application.find()
      .populate('student', '-password')
      .populate('scholarship', 'name country countryFlag')
      .sort({ updatedAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my applications (Student). Must stay above "/:id" or "me" is read as an id.
router.get('/me', requireAuth, async (req, res) => {
  try {
    const apps = await Application.find({ student: req.user._id })
      .populate('scholarship')
      .sort({ updatedAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single application (Admin)
router.get('/:id', requireAdmin, async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate('student', '-password')
      .populate('scholarship');
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create application (logged-in student applies for themselves)
router.post('/', requireAuth, async (req, res) => {
  const application = new Application({
    student: req.user._id,
    scholarship: req.body.scholarship,
    status: 'Profile Received',
    progress: 5
  });
  try {
    const newApp = await application.save();
    res.status(201).json(newApp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update application (Admin)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const updatedApp = await Application.findByIdAndUpdate(req.params.id, {
      ...req.body,
      lastUpdate: Date.now()
    }, { new: true });
    res.json(updatedApp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete application (Admin)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
