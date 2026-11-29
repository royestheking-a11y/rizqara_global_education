const mongoose = require('mongoose');

// Single-document site settings (office address, hours) editable from the admin panel.
const siteSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },   // "main"
  officeName: { type: String, default: 'RizQara Global Education' },
  address: { type: String, default: '' },                // full street address
  city: { type: String, default: '' },
  hours: { type: String, default: 'Sat–Thu, 9 AM – 9 PM' },
  mapQuery: { type: String, default: '' },               // optional override for the map, e.g. "23.7808,90.4067"
  phone: { type: String, default: '+880 1915-342776' },
  email: { type: String, default: 'rizqaraglobaleducation@gmail.com' }
}, { timestamps: true });

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
