const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const TeamMember = require('../models/TeamMember');

const FIELDS = ['name', 'role', 'photo', 'bio', 'languages', 'specialties', 'linkedin', 'order', 'active'];
const pick = b => Object.fromEntries(FIELDS.filter(k => b[k] !== undefined).map(k => [k, b[k]]));

// Public: active members in display order.
router.get('/', async (req, res) => {
  try { res.json(await TeamMember.find({ active: true }).sort({ order: 1, createdAt: 1 })); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: everyone, including hidden members.
router.get('/all', requireAdmin, async (req, res) => {
  try { res.json(await TeamMember.find().sort({ order: 1, createdAt: 1 })); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', requireAdmin, async (req, res) => {
  try { res.status(201).json(await TeamMember.create(pick(req.body))); }
  catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try { res.json(await TeamMember.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true })); }
  catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try { await TeamMember.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
