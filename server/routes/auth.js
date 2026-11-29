const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const { sendMail, button } = require('../utils/mailer');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

// Fields a student may set on their own account. Everything else (role,
// password, payments, timestamps...) is ignored if sent.
const PROFILE_FIELDS = [
  'name', 'phone', 'country', 'educationLevel', 'gpa', 'targetDegree', 'targetCountry',
  'targetSubject', 'ieltsStatus', 'budget', 'passportStatus', 'preferredIntake',
  'profileCompletion', 'profileImage', 'savedScholarships', 'documents', 'notifications', 'emailReminders'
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

const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://rizqaraglobaleducation.vercel.app').replace(/\/$/, '');
const sha256 = v => crypto.createHash('sha256').update(v).digest('hex');

// Forgot password: always answers the same way, so it can't be used to discover which emails have accounts.
router.post('/forgot-password', authLimiter, async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const reply = { message: 'If an account exists for that email, a reset link is on its way. It expires in 1 hour.' };
  if (!email) return res.status(400).json({ message: 'Email is required' });
  try {
    const user = await User.findOne({ email });
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      await User.updateOne({ _id: user._id }, { resetPasswordHash: sha256(token), resetPasswordExpires: new Date(Date.now() + 60 * 60 * 1000) });
      const link = `${FRONTEND_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
      await sendMail({
        to: email,
        subject: 'Reset your RizQara password',
        title: 'Reset your password',
        text: `Hi ${user.name}, reset your RizQara password here (valid for 1 hour): ${link}`,
        html: `<p style="margin:0 0 16px;line-height:1.6">Hi ${user.name.replace(/[<>&]/g, '')}, we received a request to reset your password. This link is valid for <strong>1 hour</strong>.</p>
               <p style="margin:0 0 20px">${button(link, 'Choose a new password')}</p>
               <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.6">If you didn't ask for this, you can ignore this email — your password won't change.</p>`,
      });
    }
    res.json(reply);
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.json(reply);
  }
});

// Reset password with the emailed token.
router.post('/reset-password', authLimiter, async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const { token, password } = req.body;
  if (!email || !token || !password) return res.status(400).json({ message: 'Missing details' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  try {
    const user = await User.findOne({ email }).select('+resetPasswordHash +resetPasswordExpires');
    const valid = user && user.resetPasswordHash && user.resetPasswordExpires > new Date() &&
      crypto.timingSafeEqual(Buffer.from(user.resetPasswordHash), Buffer.from(sha256(String(token))));
    if (!valid) return res.status(400).json({ message: 'This reset link is invalid or has expired. Please request a new one.' });
    user.password = await bcrypt.hash(password, await bcrypt.genSalt(10));
    user.resetPasswordHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ message: 'Password updated. You can now log in.' });
  } catch (err) {
    console.error('Reset password error:', err.message);
    res.status(500).json({ message: 'Could not reset password. Please try again.' });
  }
});

module.exports = router;
