const mongoose = require('mongoose');

// Counsellors and staff shown on the About page ("Meet your counsellors").
const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  role: { type: String, trim: true },                // e.g. "Senior Counsellor — Europe"
  photo: { type: String },
  bio: { type: String, maxlength: 600 },
  languages: [{ type: String }],                     // e.g. ["Bangla", "English"]
  specialties: [{ type: String }],                   // e.g. ["Hungary", "SOP writing"]
  linkedin: { type: String },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('TeamMember', teamMemberSchema);
