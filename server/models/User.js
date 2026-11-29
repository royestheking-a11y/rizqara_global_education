const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'student'], default: 'student' },
  country: { type: String },
  educationLevel: { type: String },
  gpa: { type: String },
  targetDegree: { type: String },
  targetCountry: { type: String },
  targetSubject: { type: String },
  ieltsStatus: { type: String },
  budget: { type: String },
  passportStatus: { type: String },
  preferredIntake: { type: String },
  profileCompletion: { type: Number, default: 0 },
  profileImage: { type: String },
  savedScholarships: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Scholarship' }],
  documents: {
    type: Map,
    of: String,
    default: {}
  },
  payments: [{
    id: String,
    date: String,
    type: { type: String },
    amount: String,
    status: String,
    method: String
  }],
  notifications: [{
    id: String,
    title: String,
    message: String,
    date: String,
    type: { type: String },
    isRead: { type: Boolean, default: false }
  }],
  // Password reset: only a SHA-256 hash of the emailed token is stored. Never returned by queries.
  resetPasswordHash: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  // Deadline reminders already sent, e.g. "<scholarshipId>:14" — prevents duplicates.
  remindersSent: { type: [String], default: [], select: false },
  emailReminders: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
