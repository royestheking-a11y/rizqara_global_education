const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const SiteSetting = require('../models/SiteSetting');

const FIELDS = ['officeName', 'address', 'city', 'hours', 'mapQuery', 'phone', 'email'];
const pick = b => Object.fromEntries(FIELDS.filter(k => typeof b[k] === 'string').map(k => [k, b[k].trim().slice(0, 300)]));

router.get('/', async (req, res) => {
  try {
    const s = await SiteSetting.findOne({ key: 'main' }).lean();
    res.json(s || new SiteSetting({ key: 'main' }).toObject());
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/', requireAdmin, async (req, res) => {
  try {
    const s = await SiteSetting.findOneAndUpdate({ key: 'main' }, { $set: pick(req.body) }, { new: true, upsert: true, setDefaultsOnInsert: true });
    res.json(s);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
