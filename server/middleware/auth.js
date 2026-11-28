const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Reads "Authorization: Bearer <token>" and returns the decoded payload, or null.
function decodeToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// Any logged-in user. The user is loaded from the database on every request,
// so deleted accounts and role changes take effect immediately.
async function requireAuth(req, res, next) {
  const decoded = decodeToken(req);
  if (!decoded?.id) return res.status(401).json({ message: 'Please log in' });
  try {
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'Please log in' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
}

// Logged-in admin only.
function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    next();
  });
}

module.exports = { requireAuth, requireAdmin };
