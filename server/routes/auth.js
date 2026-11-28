const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

// Fields a student may set on their own account. Everything else (role,
// password, payments, timestamps...) is ignored if sent.
const PROFILE_FIELDS = [
  'name', 'phone', 'country', 'educationLevel', 'gpa', 'targetDegree', 'targetCountry',
  'targetSubject', 'ieltsStatus', 'budget', 'passportStatus', 'preferredIntake',
  'profileCompletion', 'profileImage', 'savedScholarships', 'documents', 'notifications'
];

const pick = (obj, keys) => Object.fromEntries(keys.filter(k => obj[k] !== undefined).map(k => [k, obj[k]]));

const signToken = (user, expiresIn) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn });

const withoutPassword = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

// 10 attempts per 15 minutes per IP for login and signup.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait 15 minutes and try again.' }
});

// Register (always creates a student account)
router.post('/register', authLimiter, async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { name, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    if (await User.findOne({ email })) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = new User({
      ...pick(req.body, PROFILE_FIELDS),
      name,
      email,
      password: hashedPassword,
      role: 'student'
    });

    await user.save();
    res.json({ token: signToken(user, '7d'), user: withoutPassword(user) });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// Login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password?.trim();
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email });
    const isMatch = user ? await bcrypt.compare(password, user.password) : false;
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

    res.json({ token: signToken(user, '30d'), user: withoutPassword(user) });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// Get Profile
router.get('/profile', requireAuth, (req, res) => {
  res.json(req.user);
});

// Update Profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      pick(req.body, PROFILE_FIELDS),
      { new: true, runValidators: true }
    ).select('-password');
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
