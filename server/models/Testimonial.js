const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String },           // study destination
  program: { type: String },           // e.g. "BSc Computer Engineering"
  university: { type: String },
  scholarship: { type: String },       // e.g. "Stipendium Hungaricum"
  feedback: { type: String },
  image: { type: String },             // student portrait
  coverImage: { type: String },        // campus / arrival / celebration photo shown on the card
  videoUrl: { type: String },          // optional video testimonial (YouTube, Vimeo or direct .mp4 link)
  rating: { type: Number, min: 1, max: 5, default: 5 },
  featured: { type: Boolean, default: false }, // shown first, and on the home page
  status: { type: String },
  year: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);
